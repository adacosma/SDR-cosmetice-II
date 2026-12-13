
package com.form.backend.controller;

import com.form.backend.dto.RecommendationRequest;
import com.form.backend.service.RecommendationService;

import tools.jackson.databind.JsonNode;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recommendations")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @PostMapping
    public JsonNode getRecommendations(@RequestBody RecommendationRequest request) {
        return recommendationService.getRecommendations(request);
    }
}
