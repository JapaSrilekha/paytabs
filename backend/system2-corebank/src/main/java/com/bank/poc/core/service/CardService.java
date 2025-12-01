package com.bank.poc.core.service;

import com.bank.poc.core.dto.TransactionRequest;
import com.bank.poc.core.dto.TransactionResponse;
import com.bank.poc.core.entity.Card;
import com.bank.poc.core.entity.Transaction;
import com.bank.poc.core.repository.CardRepository;
import com.bank.poc.core.repository.TransactionRepository;
import com.bank.poc.core.util.HashUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CardService {
    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;

    public CardService(CardRepository cardRepository, TransactionRepository transactionRepository) {
        this.cardRepository = cardRepository;
        this.transactionRepository = transactionRepository;
    }

    public List<Transaction> allTransactions() {
        return transactionRepository.findAll();
    }

    public List<Transaction> transactionsForCard(String cardNumber) {
        return transactionRepository.findAllByCardNumber(cardNumber);
    }

    @Transactional
    public TransactionResponse process(TransactionRequest req) {
        Transaction t = new Transaction();
        t.setCardNumber(req.getCardNumber());
        t.setAmount(req.getAmount());
        t.setType(req.getType());
        t.setTimestamp(LocalDateTime.now());

        // lookup card
        Card card = cardRepository.findById(req.getCardNumber()).orElse(null);
        if (card == null) {
            t.setStatus("FAILED");
            t.setReason("Invalid card");
            transactionRepository.save(t);
            return buildResponse(false, "Invalid card");
        }

        // verify PIN
        String providedHash = HashUtil.sha256Hex(req.getPin());
        if (!providedHash.equals(card.getPinHash())) {
            t.setStatus("FAILED");
            t.setReason("Invalid PIN");
            transactionRepository.save(t);
            return buildResponse(false, "Invalid PIN");
        }

        if ("withdraw".equalsIgnoreCase(req.getType())) {
            if (req.getAmount() <= 0) {
                t.setStatus("FAILED");
                t.setReason("Invalid amount");
                transactionRepository.save(t);
                return buildResponse(false, "Amount must be > 0");
            }
            if (card.getBalance() < req.getAmount()) {
                t.setStatus("FAILED");
                t.setReason("Insufficient balance");
                transactionRepository.save(t);
                return buildResponse(false, "Insufficient balance");
            }
            card.setBalance(card.getBalance() - req.getAmount());
            cardRepository.save(card);

            t.setStatus("SUCCESS");
            t.setReason("withdraw processed");
            transactionRepository.save(t);
            return buildResponse(true, "Withdrawal successful");
        } else if ("topup".equalsIgnoreCase(req.getType())) {
            if (req.getAmount() <= 0) {
                t.setStatus("FAILED");
                t.setReason("Invalid amount");
                transactionRepository.save(t);
                return buildResponse(false, "Amount must be > 0");
            }
            card.setBalance(card.getBalance() + req.getAmount());
            cardRepository.save(card);

            t.setStatus("SUCCESS");
            t.setReason("topup processed");
            transactionRepository.save(t);
            return buildResponse(true, "Topup successful");
        } else {
            t.setStatus("FAILED");
            t.setReason("Unknown type");
            transactionRepository.save(t);
            return buildResponse(false, "Unknown transaction type");
        }
    }

    private TransactionResponse buildResponse(boolean ok, String message) {
        TransactionResponse r = new TransactionResponse();
        r.setSuccess(ok);
        r.setMessage(message);
        return r;
    }
}
