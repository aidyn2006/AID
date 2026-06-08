package com.example.aid.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppProperties(Jwt jwt, Cors cors) {

    public record Jwt(String secret, String issuer, long expirationMinutes) {
    }

    public record Cors(String allowedOrigins) {
    }
}
