package com.manavault.controller;

import com.manavault.model.Card;
import com.manavault.service.CardService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cards")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class CardController {

    private final CardService cardService;

    @GetMapping
    @Operation(summary = "Get all cards")
    public List<Card> getAllCards() {
        return cardService.getAllCards();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a card by ID")
    public ResponseEntity<Card> getCardById(@PathVariable Long id) {
        return ResponseEntity.of(cardService.getCardById(id));
    }

    @PostMapping
    @Operation(summary = "Add a card")
    public ResponseEntity<Card> addCard(@Valid @RequestBody Card card) {
        card.setId(null);
        Card savedCard = cardService.addCard(card);
        URI location = URI.create("/api/cards/" + savedCard.getId());
        return ResponseEntity.created(location).body(savedCard);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a card")
    public ResponseEntity<Card> updateCard(@PathVariable Long id, @Valid @RequestBody Card card) {
        return ResponseEntity.of(cardService.updateCard(id, card));
    }

    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload or replace a card image")
    public ResponseEntity<Card> uploadImage(@PathVariable Long id,
                                           @RequestParam("file") MultipartFile file) {
        return ResponseEntity.of(cardService.uploadImage(id, file));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a card")
    public ResponseEntity<Void> deleteCard(@PathVariable Long id) {
        if (cardService.getCardById(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        cardService.deleteCard(id);
        return ResponseEntity.noContent().build();
    }
}
