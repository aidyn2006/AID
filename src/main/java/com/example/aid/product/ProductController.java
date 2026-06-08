package com.example.aid.product;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ProductController {

    @GetMapping("/health")
    public HealthResponse health() {
        return new HealthResponse("ok", "All in Deal API is running");
    }

    @GetMapping("/products")
    public List<ProductResponse> products() {
        return List.of(
                new ProductResponse(1L, "Wireless Headphones", "Tech", new BigDecimal("49.99"), "https://images.unsplash.com/photo-1518441902117-f0a8c9e8c5f2?auto=format&fit=crop&w=800&q=80"),
                new ProductResponse(2L, "Minimal Desk Lamp", "Home", new BigDecimal("21.99"), "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80"),
                new ProductResponse(3L, "Running Sneakers", "Fashion", new BigDecimal("59.99"), "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"),
                new ProductResponse(4L, "Portable Coffee Mug", "Lifestyle", new BigDecimal("12.99"), "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=800&q=80")
        );
    }

    public record HealthResponse(String status, String message) {
    }

    public record ProductResponse(Long id, String name, String category, BigDecimal price, String imageUrl) {
    }
}
