package com.example.aid.auth;

import com.example.aid.config.AppProperties;
import com.example.aid.user.UserAccount;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final AppProperties properties;

    public JwtService(AppProperties properties) {
        this.properties = properties;
    }

    public String generateToken(UserAccount user) {
        long issuedAt = Instant.now().getEpochSecond();
        long expiresAt = issuedAt + (properties.jwt().expirationMinutes() * 60);
        String headerJson = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
        String payloadJson = "{\"sub\":\"" + escape(user.getEmail()) + "\",\"uid\":\"" + user.getId() + "\",\"role\":\"" + user.getRole().name() + "\",\"iat\":" + issuedAt + ",\"exp\":" + expiresAt + ",\"iss\":\"" + escape(properties.jwt().issuer()) + "\"}";
        String header = base64Url(headerJson);
        String payload = base64Url(payloadJson);
        String signature = sign(header + "." + payload);
        return header + "." + payload + "." + signature;
    }

    public String extractSubject(String token) {
        return getClaim(token, "sub");
    }

    public boolean isTokenValid(String token) {
        try {
            String[] parts = split(token);
            String signature = sign(parts[0] + "." + parts[1]);
            if (!MessageDigest.isEqual(signature.getBytes(StandardCharsets.UTF_8), parts[2].getBytes(StandardCharsets.UTF_8))) {
                return false;
            }
            long exp = Long.parseLong(getClaim(token, "exp"));
            return Instant.now().getEpochSecond() < exp;
        } catch (Exception ex) {
            return false;
        }
    }

    private String getClaim(String token, String claim) {
        String payloadJson = new String(Base64.getUrlDecoder().decode(split(token)[1]), StandardCharsets.UTF_8);
        String marker = "\"" + claim + "\":";
        int index = payloadJson.indexOf(marker);
        if (index < 0) {
            return "";
        }
        int valueStart = index + marker.length();
        if (payloadJson.charAt(valueStart) == '"') {
            int end = payloadJson.indexOf('"', valueStart + 1);
            return unescape(payloadJson.substring(valueStart + 1, end));
        }
        int end = valueStart;
        while (end < payloadJson.length() && "0123456789".indexOf(payloadJson.charAt(end)) >= 0) {
            end++;
        }
        return payloadJson.substring(valueStart, end);
    }

    private String[] split(String token) {
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            throw new IllegalArgumentException("Invalid JWT");
        }
        return parts;
    }

    private String sign(String input) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(properties.jwt().secret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return base64Url(mac.doFinal(input.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to sign JWT", ex);
        }
    }

    private String base64Url(String value) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    private String base64Url(byte[] value) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(value);
    }

    private String escape(String value) {
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    private String unescape(String value) {
        return value.replace("\\\"", "\"").replace("\\\\", "\\");
    }
}
