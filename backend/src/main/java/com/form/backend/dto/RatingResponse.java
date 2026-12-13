
package com.form.backend.dto;

public record RatingResponse(
        Long id,
        Long userId,
        Long productId,
        Integer rating
) {
}
