package com.form.backend.service;

import com.form.backend.dto.RatedProductResponse;
import com.form.backend.dto.UserProfileResponse;
import com.form.backend.entity.Product;
import com.form.backend.entity.Rating;
import com.form.backend.entity.User;
import com.form.backend.repository.RatingRepository;
import com.form.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class UserProfileService {

    private static final Set<String> VALID_SKIN_TYPES = Set.of(
            "Dry", "Oily", "Normal", "Combination", "Sensitive"
    );

    private final UserRepository userRepository;
    private final RatingRepository ratingRepository;

    public UserProfileService(UserRepository userRepository, RatingRepository ratingRepository) {
        this.userRepository = userRepository;
        this.ratingRepository = ratingRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User does not exist."));

        return buildProfileResponse(user);
    }

    @Transactional
    public UserProfileResponse updateSkinType(Long userId, String skinType) {
        if (skinType == null || !VALID_SKIN_TYPES.contains(skinType)) {
            throw new IllegalArgumentException("Invalid skin type.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User does not exist."));

        user.setSkinType(skinType);
        User saved = userRepository.save(user);

        return buildProfileResponse(saved);
    }

    private UserProfileResponse buildProfileResponse(User user) {
        List<RatedProductResponse> ratings = ratingRepository.findByUserId(user.getId())
                .stream()
                .map(this::toRatedProductResponse)
                .toList();

        return new UserProfileResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getSkinType(),
                ratings
        );
    }

    private RatedProductResponse toRatedProductResponse(Rating rating) {
        Product product = rating.getProduct();
        Double averageRating = ratingRepository.findAverageRatingByProductId(product.getId());
        Long ratingCount = ratingRepository.countRatingsByProductId(product.getId());

        return new RatedProductResponse(
                product.getId(),
                product.getName(),
                product.getBrand(),
                product.getLabel(),
                product.getPrice(),
                rating.getRating(),
                averageRating,
                ratingCount
        );
    }
}