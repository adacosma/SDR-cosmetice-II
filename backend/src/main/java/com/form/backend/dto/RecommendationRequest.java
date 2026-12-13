
package com.form.backend.dto;

import java.util.List;

public record RecommendationRequest(
        Long userId,
        List<Long> candidateProductIds,
        Integer limit
) {
}
