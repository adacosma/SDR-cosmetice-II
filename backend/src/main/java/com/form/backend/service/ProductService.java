package com.form.backend.service;

import com.form.backend.dto.ProductResponse;
import com.form.backend.entity.Product;
import com.form.backend.entity.User;
import com.form.backend.repository.ProductRepository;
import com.form.backend.repository.RatingRepository;
import com.form.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final RatingRepository ratingRepository;

    public ProductService(
            ProductRepository productRepository,
            UserRepository userRepository,
            RatingRepository ratingRepository
    ) {
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.ratingRepository = ratingRepository;
    }

    private record RatingStats(Double avg, Long count) {}

    private Map<Long, RatingStats> loadRatingStatsMap() {
        Map<Long, RatingStats> statsMap = new HashMap<>();
        for (Object[] row : ratingRepository.findAllProductRatingStats()) {
            Long productId = ((Number) row[0]).longValue();
            Double avg = row[1] != null ? ((Number) row[1]).doubleValue() : null;
            Long count = row[2] != null ? ((Number) row[2]).longValue() : 0L;
            statsMap.put(productId, new RatingStats(avg, count));
        }
        return statsMap;
    }

    public List<ProductResponse> getAllProducts() {
        Map<Long, RatingStats> statsMap = loadRatingStatsMap();
        return productRepository.findAll()
                .stream()
                .map(p -> {
                    RatingStats stats = statsMap.get(p.getId());
                    return ProductResponse.from(
                            p,
                            stats != null ? stats.avg() : null,
                            stats != null ? stats.count() : 0L
                    );
                })
                .toList();
    }

    public List<ProductResponse> getFilteredProducts(Long userId, Double maxPrice, String category) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User does not exist."));

        String skinType = user.getSkinType();
        List<Product> products = productRepository.findAll();
        Map<Long, RatingStats> statsMap = loadRatingStatsMap();

        return products.stream()
                .filter(product -> isCompatible(product, skinType))
                .filter(product -> maxPrice == null ||
                        (product.getPrice() != null && product.getPrice() <= maxPrice))
                .filter(product ->
                        category == null ||
                                category.isBlank() ||
                                (product.getLabel() != null && product.getLabel().equalsIgnoreCase(category))
                )
                .map(p -> {
                    RatingStats stats = statsMap.get(p.getId());
                    return ProductResponse.from(
                            p,
                            stats != null ? stats.avg() : null,
                            stats != null ? stats.count() : 0L
                    );
                })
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