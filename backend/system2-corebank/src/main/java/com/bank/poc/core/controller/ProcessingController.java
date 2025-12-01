package com.bank.poc.core.controller;

import com.bank.poc.core.dto.TransactionRequest;
import com.bank.poc.core.dto.TransactionResponse;
import com.bank.poc.core.entity.Card;
import com.bank.poc.core.entity.Transaction;
import com.bank.poc.core.repository.CardRepository;
import com.bank.poc.core.service.CardService;
import org.springframework.http.ResponseEntity;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ProcessingController {
    private final CardService cardService;
    private final CardRepository cardRepository;

    public ProcessingController(CardService cardService, CardRepository cardRepository) {
        this.cardService = cardService;
        this.cardRepository = cardRepository;
    }

    @PostMapping("/process")
    public ResponseEntity<TransactionResponse> process(@RequestBody TransactionRequest req) {
        if (req.getCardNumber() == null || req.getPin() == null || req.getType() == null) {
            return ResponseEntity.badRequest().body(new TransactionResponse(){
                {
                    setSuccess(false);
                    setMessage("cardNumber, pin and type are required");
                }
            });
        }

        TransactionResponse res = cardService.process(req);
        if (res.isSuccess()) return ResponseEntity.ok(res);
        return ResponseEntity.badRequest().body(res);
    }

    @GetMapping("/transactions")
    public List<Transaction> allTransactions() {
        return cardService.allTransactions();
    }

    @GetMapping("/transactions/{cardNumber}")
    public List<Transaction> transactionsForCard(@PathVariable String cardNumber) {
        return cardService.transactionsForCard(cardNumber);
    }

    @GetMapping("/card/{cardNumber}")
    public ResponseEntity<Card> getCard(@PathVariable String cardNumber) {
        return cardRepository.findById(cardNumber)
            .map(c -> ResponseEntity.ok(c))
            .orElse(ResponseEntity.<Card>notFound().build());
    }

    // Create a new card (admin action in POC)
    @PostMapping("/card")
    public ResponseEntity<?> createCard(@RequestBody Map<String, Object> body) {
        String cardNumber = (String) body.get("cardNumber");
        String pin = (String) body.get("pin");
        Object balanceObj = body.get("balance");
        String customerName = (String) body.get("customerName");

        if (cardNumber == null || pin == null || balanceObj == null || customerName == null) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "cardNumber, pin, balance and customerName are required"));
        }

        double balance;
        try {
            balance = Double.parseDouble(balanceObj.toString());
        } catch (NumberFormatException ex) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "invalid balance"));
        }

        if (cardRepository.existsById(cardNumber)) {
            return ResponseEntity.status(409).body(Map.of("success", false, "message", "card already exists"));
        }

        Card card = new Card();
        card.setCardNumber(cardNumber);
        card.setPinHash(com.bank.poc.core.util.HashUtil.sha256Hex(pin));
        card.setBalance(balance);
        card.setCustomerName(customerName);
        cardRepository.save(card);

        return ResponseEntity.ok(Map.of("success", true, "message", "card created"));
    }

    @GetMapping("/cards")
    public List<Map<String, Object>> listCards() {
        List<Card> all = cardRepository.findAll();
        return all.stream().map(c -> {
            Map<String,Object> m = new HashMap<>();
            m.put("cardNumber", c.getCardNumber());
            m.put("customerName", c.getCustomerName());
            m.put("balance", c.getBalance());
            return m;
        }).collect(Collectors.toList());
    }
}
