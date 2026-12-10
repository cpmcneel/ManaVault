package com.manavault.service;

import java.io.IOException;
import java.time.Duration;
import java.util.Locale;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

@Service
public class CardImageService {

    private final S3Client s3;
    private final S3Presigner presigner;
    private final String bucket;

    public CardImageService(S3Client s3, S3Presigner presigner,
                            @Value("${app.s3.bucket}") String bucket) {
        this.s3 = s3;
        this.presigner = presigner;
        this.bucket = bucket;
    }

    public String upload(Long cardId, MultipartFile file) {
        if (file.isEmpty() || file.getSize() > 5 * 1024 * 1024) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an image up to 5 MB.");
        }

        try (var stream = file.getInputStream(); var input = ImageIO.createImageInputStream(stream)) {
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a JPEG or PNG image.");
            }
            var reader = readers.next();
            String format;
            try {
                format = reader.getFormatName().toLowerCase(Locale.ROOT);
            } finally {
                reader.dispose();
            }
            if (!format.equals("jpeg") && !format.equals("png")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a JPEG or PNG image.");
            }

            String key = "cards/" + cardId + "/" + UUID.randomUUID();
            s3.putObject(request -> request.bucket(bucket).key(key)
                            .contentType("image/" + format).cacheControl("no-cache"),
                    RequestBody.fromBytes(file.getBytes()));
            return key;
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not read the image.", exception);
        } catch (SdkException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not upload the image to S3.", exception);
        }
    }

    public String getUrl(String key) {
        if (key == null) return null;
        return presigner.presignGetObject(request -> request
                        .signatureDuration(Duration.ofMinutes(15))
                        .getObjectRequest(object -> object.bucket(bucket).key(key)))
                .url().toString();
    }

    public void delete(String key) {
        if (key != null) {
            s3.deleteObject(request -> request.bucket(bucket).key(key));
        }
    }
}
