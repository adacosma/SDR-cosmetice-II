package com.form.backend.dto;


public record LoginRequest(
        String email,
        String password
) {}
