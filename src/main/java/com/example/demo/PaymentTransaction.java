package com.example.demo;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
public class PaymentTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private BigDecimal amount;
    private String currency;
    private String senderBank;
    private String recipientBank;
    private String status; // PENDING, SUCCESS, FAILED
    private LocalDateTime timestamp;

    public PaymentTransaction() {
    }

    public PaymentTransaction(BigDecimal amount, String currency, String senderBank, String recipientBank,
            String status, LocalDateTime timestamp) {
        this.amount = amount;
        this.currency = currency;
        this.senderBank = senderBank;
        this.recipientBank = recipientBank;
        this.status = status;
        this.timestamp = timestamp;
    }

    public UUID getId() {
        return id;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getCurrency() {
        return currency;
    }

    public String getSenderBank() {
        return senderBank;
    }

    public String getRecipientBank() {
        return recipientBank;
    }

    public String getStatus() {
        return status;
    }

    public void setId(java.util.UUID id) {
        this.id = id;
    }

    public void setAmount(java.math.BigDecimal amount) {
        this.amount = amount;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public void setSenderBank(String senderBank) {
        this.senderBank = senderBank;
    }

    public void setRecipientBank(String recipientBank) {
        this.recipientBank = recipientBank;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setTimestamp(java.time.LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}
