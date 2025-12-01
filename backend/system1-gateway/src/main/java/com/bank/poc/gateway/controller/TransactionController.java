package com.bank.poc.gateway.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@RestController
public class TransactionController {
    private final WebClient client = WebClient.create("http://localhost:8082");

    @PostMapping(path = "/transaction", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> handleTransaction(@RequestBody Map<String, Object> req) {
        // basic validation
        String cardNumber = (String) req.get("cardNumber");
        String pin = (String) req.get("pin");
        Object amountObj = req.get("amount");
        String type = (String) req.get("type");

        if (cardNumber == null || pin == null || amountObj == null || type == null) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "cardNumber, pin, amount and type are required"));
        }

        double amount;
        try {
            amount = Double.parseDouble(amountObj.toString());
            if (amount <= 0) return ResponseEntity.badRequest().body(Map.of("success", false, "message", "amount must be > 0"));
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "invalid amount"));
        }

        if (!"withdraw".equalsIgnoreCase(type) && !"topup".equalsIgnoreCase(type)) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "type must be 'withdraw' or 'topup'"));
        }

        if (!cardNumber.startsWith("4")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("success", false, "message", "Card range not supported"));
        }

        // forward to system2
        try {
            Map<?, ?> res = client.post()
                    .uri("/process")
                    .bodyValue(req)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            return ResponseEntity.status(200).body(res);
        } catch (Exception e) {
            return ResponseEntity.status(502).body(Map.of("success", false, "message", "Unable to forward to System 2"));
        }
    }
}
