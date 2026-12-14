package com.form.backend.dto;

public record RatedProductResponse(
        Long productId,
        String name,
        String brand,
        String label,
        Double price,
        Integer rating,
        Double averageRating,
        Long ratingCount
) {
}