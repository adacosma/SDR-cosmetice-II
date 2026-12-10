package com.form.backend.dto;


public record AuthResponse(
        Long userId,
        String username,
        String email,
        String skinType,
        String token
) {}
