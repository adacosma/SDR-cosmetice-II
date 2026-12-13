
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
        Boolean sensitive
) {
    public static ProductResponse from(Product product) {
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
                product.getSensitive()
        );
    }
}
