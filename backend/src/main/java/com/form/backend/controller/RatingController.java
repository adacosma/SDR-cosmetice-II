
package com.form.backend.controller;

import com.form.backend.dto.RatingRequest;
import com.form.backend.dto.RatingResponse;
import com.form.backend.service.RatingService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ratings")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class RatingController {

    private final RatingService ratingService;

    public RatingController(RatingService ratingService) {
        this.ratingService = ratingService;
    }

    @PostMapping
    public RatingResponse saveRating(@RequestBody RatingRequest request) {
        return ratingService.saveRating(request);
    }
}
