package com.form.backend.service;

import com.form.backend.dto.ProductResponse;
import com.form.backend.entity.Product;
import com.form.backend.entity.User;
import com.form.backend.repository.ProductRepository;
import com.form.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public ProductService(ProductRepository productRepository, UserRepository userRepository) {
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll()
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    public List<ProductResponse> getFilteredProducts(Long userId, Double maxPrice, String category) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User does not exist."));

        String skinType = user.getSkinType();
        List<Product> products = productRepository.findAll();

        return products.stream()
                .filter(product -> isCompatible(product, skinType))
                .filter(product -> maxPrice == null ||
                        (product.getPrice() != null && product.getPrice() <= maxPrice))
                .filter(product ->
                        category == null ||
                                category.isBlank() ||
                                (product.getLabel() != null && product.getLabel().equalsIgnoreCase(category))
                )
                .map(ProductResponse::from)
                .toList();
    }

    private boolean isCompatible(Product product, String skinType) {
        boolean combination = Boolean.TRUE.equals(product.getCombination());
        boolean dry = Boolean.TRUE.equals(product.getDry());
        boolean normal = Boolean.TRUE.equals(product.getNormal());
        boolean oily = Boolean.TRUE.equals(product.getOily());
        boolean sensitive = Boolean.TRUE.equals(product.getSensitive());

        boolean allFalse = !combination && !dry && !normal && !oily && !sensitive;
        boolean allTrue = combination && dry && normal && oily && sensitive;

        if (allFalse || allTrue) {
            return true;
        }

        return switch (skinType) {
            case "Combination" -> combination;
            case "Dry" -> dry;
            case "Normal" -> normal;
            case "Oily" -> oily;
            case "Sensitive" -> sensitive;
            default -> false;
        };
    }
}