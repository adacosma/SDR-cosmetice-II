
package com.form.backend.dto;

public record RatingRequest(
        Long userId,
        Long productId,
        Integer rating
) {
}
