import { useState } from "react";
import type { Product } from "../types/Product";
import ProductPlaceholder from "./ProductPlaceholder";
import RateProductModal from "./RateProductModal";
import RatingStars from "./RatingStars";

interface Props {
    product: Product;
    userRating?: number;
    onRate?: (productId: number, rating: number) => Promise<void> | void;
    onSelect?: (product: Product) => void;
}

export default function ProductCard({
                                        product,
                                        userRating = 0,
                                        onRate,
                                        onSelect,
                                    }: Props) {
    const [isRateModalOpen, setIsRateModalOpen] = useState(false);

    const handleCardClick = () => {
        if (onSelect) {
            onSelect(product);
        }
    };

    const avg =
        product.averageRating != null && !Number.isNaN(Number(product.averageRating))
            ? Number(product.averageRating)
            : null;

    const hasRated = userRating > 0;

    return (
        <>
            <article
                className="product-card"
                onClick={handleCardClick}
                style={{
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                    ...(onSelect ? { cursor: "pointer" } : {}),
                }}
            >
                <ProductPlaceholder label={product.label} brand={product.brand} />
                <div
                    className="product-card-content"
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        flex: 1,
                    }}
                >
                    <span className="eyebrow">{product.brand || "Brand unavailable"}</span>
                    <h3>{product.name}</h3>
                    <p className="product-category">{product.label}</p>

                    <div
                        style={{
                            marginTop: "auto",
                            paddingTop: "0.75rem",
                            width: "100%",
                        }}
                    >
                        <div className="product-card-bottom">
                            <strong>{Number(product.price).toFixed(2)}</strong>
                            <span className="price-unit">- $</span>
                        </div>

                        {onRate && (
                            <div
                                className="rate-row"
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                    width: "100%",
                                }}
                            >
                                {!hasRated ? (
                                    <>
                                        <span>Not rated yet</span>
                                        <button
                                            type="button"
                                            className="text-button"
                                            onClick={() => setIsRateModalOpen(true)}
                                            style={{
                                                fontWeight: 600,
                                                color: "#1f171a",
                                            }}
                                        >
                                            Rate
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <span>Your rating</span>
                                        <RatingStars value={userRating} />
                                    </>
                                )}
                            </div>
                        )}

                        <div
                            className="rate-row"
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                fontSize: "0.95rem",
                                color: "#2c2024",
                                fontWeight: 500,
                                width: "100%",
                            }}
                        >
                            <span>Overall rating</span>
                            <span
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "0.25rem",
                                    fontWeight: 700,
                                    fontSize: "1rem",
                                    color: "#1f171a",
                                }}
                            >
                                {avg != null ? avg.toFixed(1) : "—"}
                                <span
                                    aria-hidden="true"
                                    style={{
                                        color: "#D4AF37",
                                        fontSize: "1.1rem",
                                    }}
                                >
                                    ★
                                </span>
                                {product.ratingCount != null && (
                                    <span
                                        style={{
                                            fontWeight: 400,
                                            fontSize: "0.9rem",
                                            color: "#5c4a50",
                                            marginLeft: "0.15rem",
                                        }}
                                    >
                                        ({product.ratingCount}{" "}
                                        {product.ratingCount === 1 ? "rating" : "ratings"})
                                    </span>
                                )}
                            </span>
                        </div>
                    </div>
                </div>
            </article>

            {onRate && (
                <RateProductModal
                    product={isRateModalOpen ? product : null}
                    onClose={() => setIsRateModalOpen(false)}
                    onSubmit={onRate}
                />
            )}
        </>
    );
}