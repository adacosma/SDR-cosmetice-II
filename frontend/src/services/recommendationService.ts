import { apiRequest } from "./api";

export interface Recommendation {
  id: number;
  final_score: number;
  content_score?: number;
  collaborative_score?: number;
  recommendation_method?: string;
}

export interface RecommendationResponse {
  user_id: number;
  count: number;
  recommendations: Recommendation[];
}

export function getRecommendations(userId: number, candidateProductIds: number[], limit = 5) {
  return apiRequest<RecommendationResponse>("/api/recommendations", {
    method: "POST",
    body: JSON.stringify({ userId, candidateProductIds, limit }),
  });
}