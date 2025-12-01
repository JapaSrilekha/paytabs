package com.bank.poc.core.config;

import com.bank.poc.core.entity.Card;
import com.bank.poc.core.repository.CardRepository;
import com.bank.poc.core.util.HashUtil;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {
    private final CardRepository cardRepository;

    public DataLoader(CardRepository cardRepository) {
        this.cardRepository = cardRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (!cardRepository.existsById("4123456789012345")) {
            Card card = new Card();
            card.setCardNumber("4123456789012345");
            card.setPinHash(HashUtil.sha256Hex("1234"));
            card.setBalance(1000.00);
            card.setCustomerName("John Doe");
            cardRepository.save(card);
        }

        // Add a test card outside supported range for negative tests
        if (!cardRepository.existsById("5123456789012345")) {
            Card card = new Card();
            card.setCardNumber("5123456789012345");
            card.setPinHash(HashUtil.sha256Hex("0000"));
            card.setBalance(500.00);
            card.setCustomerName("Jane Card" );
            cardRepository.save(card);
        }
    }
}
