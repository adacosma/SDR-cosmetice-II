import { apiRequest } from "./api";
import type { Product } from "../types/Product";

export function getProducts() {
  return apiRequest<Product[]>("/api/products");
}
