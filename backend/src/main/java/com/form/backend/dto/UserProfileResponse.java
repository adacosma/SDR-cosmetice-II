package com.form.backend.dto;

import java.util.List;

public record UserProfileResponse(
        Long id,
        String username,
        String email,
        String skinType,
        List<RatedProductResponse> ratings
) {
}