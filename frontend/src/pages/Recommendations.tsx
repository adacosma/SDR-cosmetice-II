
import { useEffect, useMemo, useState } from "react";
import ProductDetailsModal from "../components/ProductDetailsModal";
import ProductGrid from "../components/ProductGrid";
import RateProductModal from "../components/RateProductModal";
import { getProducts } from "../services/productService";
import { saveRating } from "../services/ratingService";
import { getRecommendations } from "../services/recommendationService";
import { getUserProfile } from "../services/userService";
import type { Product, SkinType } from "../types/Product";

export default function Recommendations() {
    const initialUserId = Number(localStorage.getItem("skinmatch_user_id")) || 0;

    const [products, setProducts] = useState<Product[]>([]);
    const [recommended, setRecommended] = useState<Product[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [ratingProduct, setRatingProduct] = useState<Product | null>(null);
    const [userRatingsMap, setUserRatingsMap] = useState<Record<number, number>>({});
    const [skinType, setSkinType] = useState<SkinType | null>(null);
    const [maxPrice, setMaxPrice] = useState("");
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(false);

    const [message, setMessage] = useState(
        initialUserId ? "" : "Log in to generate personalized recommendations."
    );
    const [error, setError] = useState("");

    const categories = useMemo(
        () =>
            [...new Set(products.map((p) => p.label).filter(Boolean))].sort(),
        [products]
    );

    useEffect(() => {
        getProducts()
            .then(setProducts)
            .catch((e) => setError(e instanceof Error ? e.message : "Could not load products."));

        const userId = Number(localStorage.getItem("skinmatch_user_id"));
        if (userId) {
            getUserProfile(userId)
                .then((profile) => {
                    setSkinType(profile.skinType);

                    const map: Record<number, number> = {};
                    for (const r of profile.ratings) {
                        map[r.productId] = r.rating;
                    }
                    setUserRatingsMap(map);
                })
                .catch(() => {
                });
        }
    }, []);

    const isCompatible = (product: Product) => {
        if (!skinType) return false;

        const skinTypes: Record<SkinType, boolean> = {
            Dry: product.dry,
            Oily: product.oily,
            Normal: product.normal,
            Combination: product.combination,
            Sensitive: product.sensitive,
        };

        const values = Object.values(skinTypes);

        if (values.every(Boolean) || values.every((value) => !value)) {
            return true;
        }

        return skinTypes[skinType];
    };

    const handleSubmitRating = async (productId: number, rating: number): Promise<void> => {
        const userId = Number(localStorage.getItem("skinmatch_user_id"));
        if (!userId) {
            setError("To rate products, you must be signed in.");
            return;
        }

        setError("");

        try {
            await saveRating(userId, productId, rating);
            setUserRatingsMap((prev) => ({ ...prev, [productId]: rating }));

            const updatedProducts = await getProducts().catch(() => null);
            if (updatedProducts) {
                setProducts(updatedProducts);
                setRecommended((prev) =>
                    prev.map((item) => {
                        const fresh = updatedProducts.find((p) => p.id === item.id);
                        return fresh ?? item;
                    })
                );
                setSelectedProduct((prev) => {
                    if (!prev || prev.id !== productId) return prev;
                    return updatedProducts.find((p) => p.id === productId) ?? prev;
                });
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not save rating.");
        }
    };

    const generate = async () => {
        const userId = Number(localStorage.getItem("skinmatch_user_id"));

        if (!userId) {
            setMessage("No authenticated user found. Please log in to continue.");
            return;
        }

        const candidates = products.filter(
            (p) =>
                isCompatible(p) &&
                (!maxPrice || p.price <= Number(maxPrice)) &&
                (!category || p.label === category)
        );

        if (!candidates.length) {
            setRecommended([]);
            setMessage("No compatible products found for your selected filters.");
            return;
        }

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const result = await getRecommendations(
                userId,
                candidates.map((p) => p.id),
                5
            );

            const ids = result.recommendations.map((r) => Number(r.id));

            setRecommended(
                ids
                    .map((id) => products.find((p) => p.id === id))
                    .filter((p): p is Product => Boolean(p))
            );

            if (!ids.length) {
                setMessage(
                    "No recommendations found for the selected filters. Try adjusting your preferences."
                );
            }
        } catch (e) {
            setError(
                e instanceof Error ? e.message : "Unable to retrieve recommendations."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="page-shell">
            <section className="recommend-panel">
                <div>
                    <h2>What are you looking for today?</h2>
                    <p>Your skin type is taken from your profile. Here, you can choose additional preferences.</p>
                    {skinType && <p>Skin type: <strong>{skinType}</strong></p>}
                </div>

                <div className="recommend-controls">
                    <label className="field-label">
                        Category
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="">All categories</option>
                            {categories.map((c) => (
                                <option key={c}>{c}</option>
                            ))}
                        </select>
                    </label>

                    <label className="field-label">
                        Maximum price
                        <input
                            type="number"
                            min="0"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            placeholder="No limit"
                        />
                    </label>

                    <button
                        className="button-primary"
                        onClick={generate}
                        disabled={loading || !skinType}
                    >
                        {loading ? "Generating..." : "Generate recommendations"}
                    </button>
                </div>
            </section>

            {error && <div className="inline-alert">{error}</div>}
            {message && <div className="notice-state">{message}</div>}

            {recommended.length > 0 && (
                <section className="recommend-results">
                    <div className="section-title">
                        <div>
                            <h2>Top 5 Recommendations</h2>
                        </div>

                        <span className="result-count">
                            {recommended.length} products
                        </span>
                    </div>

                    <ProductGrid
                        products={recommended}
                        userRatingsMap={userRatingsMap}
                        onRateClick={(product) => setRatingProduct(product)}
                        onSelect={(product) => setSelectedProduct(product)}
                    />
                </section>
            )}

            <RateProductModal
                product={ratingProduct}
                onClose={() => setRatingProduct(null)}
                onSubmit={handleSubmitRating}
            />

            <ProductDetailsModal
                product={selectedProduct}
                userRating={
                    selectedProduct ? (userRatingsMap[selectedProduct.id] ?? null) : null
                }
                onClose={() => setSelectedProduct(null)}
            />
        </main>
    );
}
