import { useEffect, useState } from "react";
import type { Product } from "../types/Product";
import RatingStars from "./RatingStars";

interface Props {
    product: Product | null;
    onClose: () => void;
    onSubmit: (productId: number, rating: number) => Promise<void> | void;
}

export default function RateProductModal({ product, onClose, onSubmit }: Props) {
    const [selectedRating, setSelectedRating] = useState<number>(0);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        setSelectedRating(0);
        setSubmitting(false);
    }, [product]);

    useEffect(() => {
        if (!product) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !submitting) {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [product, submitting, onClose]);

    if (!product) return null;

    const handleConfirm = async (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedRating < 1 || submitting) return;

        setSubmitting(true);
        try {
            await onSubmit(product.id, selectedRating);
            onClose();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rate-modal-title"
            onClick={() => !submitting && onClose()}
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 1100,
                backgroundColor: "rgba(31, 23, 26, 0.55)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "1.25rem",
            }}
        >
            <form
                onSubmit={handleConfirm}
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: "100%",
                    maxWidth: "420px",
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
                        <span className="eyebrow">{product.brand || "Rate product"}</span>
                        <h2
                            id="rate-modal-title"
                            style={{ margin: "0.25rem 0 0", fontSize: "1.3rem", color: "#1f171a" }}
                        >
                            {product.name}
                        </h2>
                    </div>

                    <button
                        type="button"
                        className="text-button"
                        disabled={submitting}
                        onClick={onClose}
                        aria-label="Close rating modal"
                        style={{ fontWeight: 700, color: "#1f171a" }}
                    >
                        ✕
                    </button>
                </div>

                <p style={{ margin: "0 0 1rem", fontSize: "0.95rem", color: "#5c4a50" }}>
                    Select a rating from 1 to 5 stars:
                </p>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0.9rem 1rem",
                        borderRadius: "12px",
                        backgroundColor: "#f6ece9",
                        marginBottom: "1.4rem",
                    }}
                >
                    <RatingStars
                        value={selectedRating}
                        onChange={submitting ? undefined : setSelectedRating}
                    />
                    <span style={{ fontWeight: 600, fontSize: "0.95rem", color: "#1f171a" }}>
                        {selectedRating > 0
                            ? `${selectedRating} / 5 ${selectedRating === 1 ? "star" : "stars"}`
                            : "No stars selected"}
                    </span>
                </div>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: "0.75rem",
                    }}
                >
                    <button
                        type="button"
                        className="text-button"
                        disabled={submitting}
                        onClick={onClose}
                        style={{ fontWeight: 600, color: "#5c4a50" }}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="button-primary"
                        disabled={selectedRating < 1 || submitting}
                    >
                        {submitting ? "Submitting..." : "Submit"}
                    </button>
                </div>
            </form>
        </div>
    );
}