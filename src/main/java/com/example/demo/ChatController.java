package com.example.demo;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;

@RestController
@RequestMapping("/chat")
@CrossOrigin(origins = "*")
public class ChatController {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private final JdbcTemplate jdbcTemplate;
    private final RestTemplate restTemplate;

    public ChatController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
        this.restTemplate = new RestTemplate();
    }

    @PostMapping
    public Map<String, Object> chat(@RequestBody Map<String, String> payload) {
        String userQuestion = payload.get("message");

        // 1. Get SQL from Gemini
        String sql = getSqlFromGemini(userQuestion);
        System.out.println("Generated SQL: " + sql);

        // 2. Execute SQL
        Map<String, Object> response = new HashMap<>();
        response.put("sql", sql);

        try {
            // Basic safety check (very naive, do not use in production without stricter
            // guardrails)
            if (!sql.trim().toLowerCase().startsWith("select")) {
                throw new RuntimeException("Only SELECT queries are allowed.");
            }
            List<Map<String, Object>> results = jdbcTemplate.queryForList(sql);
            response.put("data", results);
        } catch (Exception e) {
            response.put("error", e.getMessage());
        }

        return response;
    }

    private String getSqlFromGemini(String question) {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key="
                + geminiApiKey;

        String schema = "Table: payment_transaction\n" +
                "Columns: id (UUID), amount (BigDecimal), currency (String), sender_bank (String), recipient_bank (String), status (String), timestamp (LocalDateTime)\n"
                +
                "\n" +
                "Table: bank\n" +
                "Columns: name (String), currency (String), balance (BigDecimal)\n" +
                "Note: 'name' is the primary key for bank. sender_bank and recipient_bank in payment_transaction refer to bank.name.\n"
                +
                "Database: PostgreSQL";

        String prompt = "You are a SQL generator. Given the database schema below, write a PostgreSQL query to answer the user's question.\n"
                +
                "Schema:\n" + schema + "\n" +
                "Rules:\n" +
                "1. Return ONLY the raw SQL query. No markdown, no backticks, no explanation.\n" +
                "2. Use the table name 'payment_transaction'.\n" +
                "3. If the question is about 'volume' or 'total', use SUM(amount).\n" +
                "4. If the question is about 'count', use COUNT(*).\n" +
                "User Question: " + question;

        // Construct JSON Body for Gemini
        Map<String, Object> content = new HashMap<>();
        Map<String, Object> part = new HashMap<>();
        part.put("text", prompt);
        content.put("parts", new Object[] { part });

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", new Object[] { content });

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.POST, entity, Map.class);
            Map<String, Object> body = response.getBody();

            // Parse Gemini Response (Deeply nested JSON)
            // candidates[0].content.parts[0].text
            List candidates = (List) body.get("candidates");
            Map candidate = (Map) candidates.get(0);
            Map contentMap = (Map) candidate.get("content");
            List parts = (List) contentMap.get("parts");
            Map partMap = (Map) parts.get(0);
            String text = (String) partMap.get("text");

            // Clean up markdown if present
            return text.replaceAll("```sql", "").replaceAll("```", "").trim();
        } catch (Exception e) {
            e.printStackTrace();
            return "SELECT 1"; // Fallback
        }
    }
}
