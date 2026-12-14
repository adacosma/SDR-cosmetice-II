import { apiRequest } from "./api";
import type { SkinType } from "../types/Product";

export interface RatedProduct {
    productId: number;
    name: string;
    brand: string | null;
    label: string | null;
    price: number | null;
    rating: number;
}

export interface UserProfile {
    id: number;
    username: string;
    email: string;
    skinType: SkinType | null;
    ratings: RatedProduct[];
}

export function getUserProfile(userId: number) {
    return apiRequest<UserProfile>(`/api/users/${userId}/profile`);
}

export function updateSkinType(userId: number, skinType: SkinType) {
    return apiRequest<UserProfile>(`/api/users/${userId}/skin-type`, {
        method: "PATCH",
        body: JSON.stringify({ skinType }),
    });
}