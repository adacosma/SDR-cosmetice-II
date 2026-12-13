
package com.form.backend.service;

import com.form.backend.dto.RecommendationRequest;

import tools.jackson.databind.JsonNode;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;

@Service
public class RecommendationService {

    private final RestClient restClient;

    public RecommendationService(
            @Value("${recommendation.api.url}") String pythonApiUrl
    ) {
        this.restClient = RestClient.builder()
                .baseUrl(pythonApiUrl)
                .build();
    }

    public JsonNode getRecommendations(RecommendationRequest request) {

        if (request.userId() == null ||
                request.candidateProductIds() == null ||
                request.candidateProductIds().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid data provided."
            );
        }

        int limit = request.limit() == null ? 5 : request.limit();

        Map<String, Object> pythonRequest = new HashMap<>();

        pythonRequest.put("user_id", request.userId());
        pythonRequest.put(
                "candidate_product_ids",
                request.candidateProductIds()
        );
        pythonRequest.put("limit", limit);

        try {

            return restClient.post()
                    .uri("/recommendations")
                    .body(pythonRequest)
                    .retrieve()
                    .body(JsonNode.class);

        } catch (RestClientException exception) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "No python response."
            );
        }
    }
}
