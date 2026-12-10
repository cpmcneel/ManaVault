package com.manavault.service;

import com.manavault.model.Card;
import com.manavault.repository.CardRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@Slf4j
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final CardImageService cardImageService;

    public List<Card> getAllCards() {
        return cardRepository.findAll().stream().map(this::withImageUrl).toList();
    }

    public Optional<Card> getCardById(Long id) {
        return cardRepository.findById(id).map(this::withImageUrl);
    }

    public Card addCard(Card card) {
        card.setImageKey(null);
        return cardRepository.save(card);
    }

    public Optional<Card> updateCard(Long id, Card updatedCard) {
        return cardRepository.findById(id).map(card -> {
            card.setName(updatedCard.getName());
            card.setSetName(updatedCard.getSetName());
            card.setColor(updatedCard.getColor());
            card.setCardType(updatedCard.getCardType());
            card.setRarity(updatedCard.getRarity());
            card.setQuantity(updatedCard.getQuantity());
            card.setCondition(updatedCard.getCondition());
            return withImageUrl(cardRepository.save(card));
        });
    }

    public void deleteCard(Long id) {
        cardRepository.findById(id).ifPresent(card -> cardImageService.delete(card.getImageKey()));
        cardRepository.deleteById(id);
    }

    public Optional<Card> uploadImage(Long id, MultipartFile file) {
        return cardRepository.findById(id).map(card -> {
            String previousKey = card.getImageKey();
            String newKey = cardImageService.upload(id, file);
            card.setImageKey(newKey);
            Card savedCard;
            try {
                savedCard = cardRepository.save(card);
            } catch (RuntimeException exception) {
                deleteUnusedImage(newKey);
                throw exception;
            }
            deleteUnusedImage(previousKey);
            return withImageUrl(savedCard);
        });
    }

    private void deleteUnusedImage(String key) {
        try {
            cardImageService.delete(key);
        } catch (RuntimeException exception) {
            log.warn("Could not remove unused card image {}", key, exception);
        }
    }

    private Card withImageUrl(Card card) {
        card.setImageUrl(cardImageService.getUrl(card.getImageKey()));
        return card;
    }
}
