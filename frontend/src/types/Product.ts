export interface Product {
  id: number;
  label: string;
  brand: string;
  name: string;
  price: number;
  ingredients: string | null;
  combination: boolean;
  dry: boolean;
  normal: boolean;
  oily: boolean;
  sensitive: boolean;
}

export type SkinType = "Dry" | "Oily" | "Normal" | "Combination" | "Sensitive";
