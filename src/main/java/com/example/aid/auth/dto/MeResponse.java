package com.example.aid.auth.dto;

import com.example.aid.user.Role;

public record MeResponse(Long id, String fullName, String email, Role role) {
}
