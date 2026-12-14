import { useEffect } from "react";
import type { Product, SkinType } from "../types/Product";
import RatingStars from "./RatingStars";

export interface ProductDetailsModalProps {
    product: Product | null;
    userRating?: number | null;
    averageRating?: number | null;
    ratingCount?: number | null;
    onClose: () => void;
}

function getCompatibleSkinTypes(product: Product): string[] {
    const map: { key: keyof Product; label: SkinType }[] = [
        { key: "dry", label: "Dry" },
        { key: "oily", label: "Oily" },
        { key: "normal", label: "Normal" },
        { key: "combination", label: "Combination" },
        { key: "sensitive", label: "Sensitive" },
    ];

    const active = map
        .filter(({ key }) => Boolean(product[key]))
        .map(({ label }) => label);

    if (active.length === 0 || active.length === map.length) {
        return ["All skin types"];
    }

    return active;
}

function parseIngredientsList(ingredients: string | null): string[] {
    if (!ingredients || !ingredients.trim()) {
        return [];
    }

    const cleaned = ingredients
        .replace(/^\[|\]$/g, "")
        .trim();

    return cleaned
        .split(",")
        .map((part) => part.replace(/^['"]|['"]$/g, "").trim())
        .filter(Boolean);
}

export default function ProductDetailsModal({
                                                product,
                                                userRating = null,
                                                averageRating,
                                                ratingCount,
                                                onClose,
                                            }: ProductDetailsModalProps) {
    useEffect(() => {
        if (!product) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [product, onClose]);

    if (!product) return null;

    const avg =
        averageRating !== undefined ? averageRating : (product.averageRating ?? null);
    const count =
        ratingCount !== undefined ? ratingCount : (product.ratingCount ?? null);
    const skinTypes = getCompatibleSkinTypes(product);
    const ingredientItems = parseIngredientsList(product.ingredients);

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            onClick={onClose}
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 1000,
                backgroundColor: "rgba(31, 23, 26, 0.55)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "1.25rem",
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: "100%",
                    maxWidth: "600px",
                    maxHeight: "88vh",
                    overflowY: "auto",
                    backgroundColor: "#fdfaf8",
                    color: "#1f171a",
                    borderRadius: "16px",
                    padding: "1.75rem",
                    boxShadow: "0 20px 50px rgba(31, 23, 26, 0.25)",
                    border: "1px solid #eadad6",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "1rem",
                        marginBottom: "1rem",
                    }}
                >
                    <div>
                        <span className="eyebrow">{product.brand || "Brand unavailable"}</span>
                        <h2
                            id="product-modal-title"
                            style={{ margin: "0.25rem 0", fontSize: "1.5rem", color: "#1f171a" }}
                        >
                            {product.name}
                        </h2>
                        <p style={{ margin: 0, color: "#5c4a50", fontSize: "0.95rem" }}>
                            {product.label || "Uncategorized"}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="text-button"
                        onClick={onClose}
                        aria-label="Close product details"
                        style={{ fontWeight: 700, color: "#1f171a" }}
                    >
                        ✕
                    </button>
                </div>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "0.75rem",
                        padding: "0.85rem 1rem",
                        borderRadius: "12px",
                        backgroundColor: "#f6ece9",
                        marginBottom: "1.25rem",
                    }}
                >
                    <div style={{ fontSize: "1.15rem", fontWeight: 700 }}>
                        {product.price != null ? `${Number(product.price).toFixed(2)} $` : "—"}
                    </div>

                    <div
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.35rem",
                            fontWeight: 700,
                            fontSize: "1rem",
                        }}
                    >
                        <span>Overall rating:</span>
                        <span>{avg != null && !Number.isNaN(Number(avg)) ? Number(avg).toFixed(1) : "—"}</span>
                        <span aria-hidden="true" style={{ color: "#D4AF37", fontSize: "1.15rem" }}>
              ★
            </span>
                        {count != null && (
                            <span style={{ fontWeight: 400, fontSize: "0.9rem", color: "#5c4a50" }}>
                ({count} {count === 1 ? "rating" : "ratings"})
              </span>
                        )}
                    </div>
                </div>

                {userRating != null && userRating > 0 && (
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "0.5rem",
                            padding: "0.75rem 1rem",
                            borderRadius: "12px",
                            backgroundColor: "#fdf2f5",
                            border: "1px solid #f0cfd8",
                            marginBottom: "1.25rem",
                            fontWeight: 600,
                            color: "#1f171a",
                        }}
                    >
            <span>
              You rated this item {userRating} {userRating === 1 ? "star" : "stars"}
            </span>
                        <RatingStars value={userRating} />
                    </div>
                )}

                <div style={{ marginBottom: "1.25rem" }}>
                    <h3 style={{ margin: "0 0 0.5rem", fontSize: "1rem", color: "#1f171a" }}>
                        Suitable skin types
                    </h3>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                        {skinTypes.map((type) => (
                            <span
                                key={type}
                                style={{
                                    padding: "0.3rem 0.7rem",
                                    borderRadius: "999px",
                                    fontSize: "0.875rem",
                                    fontWeight: 600,
                                    backgroundColor: "#efe1dd",
                                    color: "#1f171a",
                                }}
                            >
                {type}
              </span>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 style={{ margin: "0 0 0.5rem", fontSize: "1rem", color: "#1f171a" }}>
                        Ingredients
                    </h3>
                    {ingredientItems.length === 0 ? (
                        <p style={{ margin: 0, color: "#5c4a50" }}>
                            Ingredients list unavailable for this product.
                        </p>
                    ) : (
                        <ul
                            style={{
                                margin: 0,
                                paddingLeft: "1.25rem",
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                                gap: "0.35rem 1rem",
                                fontSize: "0.92rem",
                                color: "#2c2024",
                            }}
                        >
                            {ingredientItems.map((ing, idx) => (
                                <li key={`${ing}-${idx}`}>{ing}</li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}