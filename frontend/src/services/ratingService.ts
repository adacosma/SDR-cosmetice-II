import { apiRequest } from "./api";

export function saveRating(userId: number, productId: number, rating: number) {
  return apiRequest<{ id: number; userId: number; productId: number; rating: number }>(
    "/api/ratings",
    {
      method: "POST",
      body: JSON.stringify({ userId, productId, rating }),
    }
  );
}
