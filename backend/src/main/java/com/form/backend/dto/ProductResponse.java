package com.form.backend.dto;

import com.form.backend.entity.Product;

public record ProductResponse(
        Long id,
        String label,
        String brand,
        String name,
        Double price,
        String ingredients,
        Boolean combination,
        Boolean dry,
        Boolean normal,
        Boolean oily,
        Boolean sensitive,
        Double averageRating,
        Long ratingCount
) {
    public static ProductResponse from(Product product, Double averageRating, Long ratingCount) {
        return new ProductResponse(
                product.getId(),
                product.getLabel(),
                product.getBrand(),
                product.getName(),
                product.getPrice(),
                product.getIngredients(),
                product.getCombination(),
                product.getDry(),
                product.getNormal(),
                product.getOily(),
                product.getSensitive(),
                averageRating,
                ratingCount
        );
    }

    public static ProductResponse from(Product product) {
        return from(product, null, null);
    }
}