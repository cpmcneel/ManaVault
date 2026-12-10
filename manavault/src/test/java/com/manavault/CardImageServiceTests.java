package com.manavault;

import com.manavault.service.CardImageService;
import java.net.URI;
import java.util.Base64;
import java.util.function.Consumer;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class CardImageServiceTests {

    private final S3Client s3 = mock(S3Client.class);
    private final S3Presigner presigner = mock(S3Presigner.class);
    private final CardImageService service = new CardImageService(s3, presigner, "test-bucket");

    @Test
    void rejectsTextEvenWhenTheContentTypeSaysItIsAnImage() {
        var file = new MockMultipartFile("file", "fake.png", "image/png", "not an image".getBytes());
        var error = assertThrows(ResponseStatusException.class, () -> service.upload(1L, file));
        assertEquals(400, error.getStatusCode().value());
        verifyNoInteractions(s3);
    }

    @Test
    void rejectsEmptyAndOversizedFiles() {
        var empty = new MockMultipartFile("file", new byte[0]);
        var oversized = new MockMultipartFile("file", new byte[5 * 1024 * 1024 + 1]);
        assertThrows(ResponseStatusException.class, () -> service.upload(1L, empty));
        assertThrows(ResponseStatusException.class, () -> service.upload(1L, oversized));
        verifyNoInteractions(s3);
    }

    @Test
    void uploadsPngWithAUniqueKeyAndCorrectContentType() {
        byte[] png = Base64.getDecoder().decode(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=");
        var file = new MockMultipartFile("file", "card.png", "image/png", png);
        String key = service.upload(12L, file);

        assertTrue(key.startsWith("cards/12/"));
        verify(s3).putObject(argThat((Consumer<PutObjectRequest.Builder> configure) -> {
            var builder = PutObjectRequest.builder();
            configure.accept(builder);
            var request = builder.build();
            return request.bucket().equals("test-bucket") && request.key().equals(key)
                    && request.contentType().equals("image/png");
        }), any(RequestBody.class));
    }

    @Test
    void generatesTemporaryUrlsOnlyWhenACardHasAnImage() throws Exception {
        assertNull(service.getUrl(null));
        verifyNoInteractions(presigner);

        var result = mock(PresignedGetObjectRequest.class);
        when(result.url()).thenReturn(URI.create("https://example.com/signed-image").toURL());
        when(presigner.presignGetObject(org.mockito.ArgumentMatchers
                .<Consumer<GetObjectPresignRequest.Builder>>any())).thenReturn(result);

        assertEquals("https://example.com/signed-image", service.getUrl("cards/12/image"));
        verify(presigner).presignGetObject(argThat((Consumer<GetObjectPresignRequest.Builder> configure) -> {
            var builder = GetObjectPresignRequest.builder();
            configure.accept(builder);
            var request = builder.build();
            return request.signatureDuration().toMinutes() == 15
                    && request.getObjectRequest().bucket().equals("test-bucket")
                    && request.getObjectRequest().key().equals("cards/12/image");
        }));
    }
}
