package com.form.backend.repository;

import com.form.backend.entity.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RatingRepository
        extends JpaRepository<Rating, Long> {

    List<Rating> findByUserId(Long userId);

    List<Rating> findByProductId(Long productId);

    Optional<Rating> findByUserIdAndProductId(
            Long userId,
            Long productId
    );
}