package com.example.demo;

import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.UUID;
import java.util.Random;

@RestController
@RequestMapping("/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentRepository paymentRepository;
    private final BankRepository bankRepository;

    public PaymentController(PaymentRepository paymentRepository, BankRepository bankRepository) {
        this.paymentRepository = paymentRepository;
        this.bankRepository = bankRepository;
    }

    @PostMapping
    public PaymentTransaction createPayment(@RequestBody PaymentTransaction payment) {
        payment.setTimestamp(java.time.LocalDateTime.now());

        // Ledger Logic
        Bank sender = bankRepository.findById(payment.getSenderBank()).orElse(null);
        Bank recipient = bankRepository.findById(payment.getRecipientBank()).orElse(null);

        if (sender != null && recipient != null) {
            if (sender.getBalance().compareTo(payment.getAmount()) >= 0) {
                // Sufficient funds
                sender.setBalance(sender.getBalance().subtract(payment.getAmount()));
                recipient.setBalance(recipient.getBalance().add(payment.getAmount()));

                bankRepository.save(sender);
                bankRepository.save(recipient);
                payment.setStatus("SUCCESS");
            } else {
                // Insufficient funds
                payment.setStatus("FAILED");
            }
        } else {
            // Banks not found (should ideally not happen if seeded correctly, or handle
            // dynamic creation)
            payment.setStatus("FAILED_UNKNOWN_BANK");
        }

        return paymentRepository.save(payment);
    }

    @GetMapping
    public List<PaymentTransaction> getAllPayments() {
        return paymentRepository.findAll();
    }

    @PostMapping("/seed")
    public String seedData(@RequestParam(defaultValue = "10") int count) {
        // Seed Banks if empty
        if (bankRepository.count() == 0) {
            bankRepository.save(new Bank("Chase", "USD", new java.math.BigDecimal("1000000")));
            bankRepository.save(new Bank("BoA", "USD", new java.math.BigDecimal("1000000")));
            bankRepository.save(new Bank("Wells Fargo", "USD", new java.math.BigDecimal("1000000")));
            bankRepository.save(new Bank("Citi", "USD", new java.math.BigDecimal("1000000")));
            bankRepository.save(new Bank("HSBC", "EUR", new java.math.BigDecimal("1000000")));
            bankRepository.save(new Bank("Barclays", "GBP", new java.math.BigDecimal("1000000")));
        }

        String[] banks = { "Chase", "BoA", "Wells Fargo", "Citi", "HSBC", "Barclays" };
        String[] currencies = { "USD", "EUR", "GBP" };
        java.util.Random random = new java.util.Random();

        for (int i = 0; i < count; i++) {
            PaymentTransaction p = new PaymentTransaction();
            p.setAmount(new java.math.BigDecimal(random.nextInt(10000)));
            p.setCurrency(currencies[random.nextInt(currencies.length)]);
            p.setSenderBank(banks[random.nextInt(banks.length)]);
            p.setRecipientBank(banks[random.nextInt(banks.length)]);
            p.setStatus(random.nextBoolean() ? "SUCCESS" : "FAILED");
            p.setTimestamp(java.time.LocalDateTime.now().minusDays(random.nextInt(30)));
            paymentRepository.save(p);
        }
        return "Seeded " + count + " transactions";
    }

    @GetMapping("/status")
    public Map<String, String> status() {
        HashMap<String, String> map = new HashMap<>();
        map.put("status", "healthy");
        map.put("domain", "payment-processor");
        return map;
    }
}
