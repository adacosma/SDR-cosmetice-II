package com.form.backend.dto;

public record RegisterRequest(
        String username,
        String email,
        String password,
        String skinType
) {}
