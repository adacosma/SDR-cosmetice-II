
package com.form.backend.service;

import com.form.backend.dto.RatingRequest;
import com.form.backend.dto.RatingResponse;

import com.form.backend.entity.Rating;
import com.form.backend.entity.User;
import com.form.backend.entity.Product;

import com.form.backend.repository.RatingRepository;
import com.form.backend.repository.UserRepository;
import com.form.backend.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RatingService {

    private final RatingRepository ratingRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public RatingService(
            RatingRepository ratingRepository,
            UserRepository userRepository,
            ProductRepository productRepository
    ) {
        this.ratingRepository = ratingRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public RatingResponse saveRating(RatingRequest request) {

        if (request.userId() == null ||
                request.productId() == null ||
                request.rating() == null ||
                request.rating() < 1 ||
                request.rating() > 5) {

            throw new IllegalArgumentException(
                    "Rating 1-5."
            );
        }

        User user = userRepository.findById(request.userId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "No such user."
                        )
                );

        Product product = productRepository.findById(request.productId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "No such product."
                        )
                );

        Rating rating = ratingRepository
                .findByUserIdAndProductId(
                        request.userId(),
                        request.productId()
                )
                .orElseGet(Rating::new);

        rating.setUser(user);
        rating.setProduct(product);
        rating.setRating(request.rating());

        Rating saved = ratingRepository.save(rating);

        return new RatingResponse(
                saved.getId(),
                user.getId(),
                product.getId(),
                saved.getRating()
        );
    }
}
