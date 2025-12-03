package com.example.demo;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.Map;

@RestController
public class HelloController {

    @GetMapping("/")
    public String hello() {
        return "Hello, World! This is your new Java Spring Boot app.";
    }

    @GetMapping("/status")
    public Map<String, String> status() {
        HashMap<String, String> map = new HashMap<>();
        map.put("status", "healthy");
        map.put("version", "1.0.0");
        return map;
    }
}
