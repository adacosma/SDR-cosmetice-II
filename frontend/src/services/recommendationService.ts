import { apiRequest } from "./api";

export interface Recommendation {
  productId: number;
  score?: number;
}

export function getRecommendations(userId: number, candidateProductIds: number[], limit = 5) {
  return apiRequest<Recommendation[]>("/api/recommendations", {
    method: "POST",
    body: JSON.stringify({ userId, candidateProductIds, limit }),
  });
}
