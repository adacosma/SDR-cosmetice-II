
import { useEffect, useMemo, useState } from "react";
import ProductGrid from "../components/ProductGrid";
import { getProducts } from "../services/productService";
import { getRecommendations } from "../services/recommendationService";
import type { Product } from "../types/Product";

export default function Recommendations() {
    const [products, setProducts] = useState<Product[]>([]);
    const [recommended, setRecommended] = useState<Product[]>([]);
    const [maxPrice, setMaxPrice] = useState("");
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(false);

    const [message, setMessage] = useState(
        "Log in to generate personalized recommendations."
    );

    const categories = useMemo(
        () =>
            [...new Set(products.map((p) => p.label).filter(Boolean))].sort(),
        [products]
    );

    useEffect(() => {
        getProducts()
            .then(setProducts)
            .catch((e) => setMessage(e.message));
    }, []);

    const generate = async () => {
        const userId = Number(localStorage.getItem("skinmatch_user_id"));

        if (!userId) {
            setMessage("No authenticated user found. Please log in to continue.");
            return;
        }

        const candidates = products.filter(
            (p) => (!maxPrice || p.price <= Number(maxPrice)) && (!category || p.label === category)
        );

        setLoading(true);
        setMessage("");

        try {
            const result = await getRecommendations(
                userId,
                candidates.map((p) => p.id),
                5
            );

            const ids = result.map((r) => typeof r === "number" ? r : r.productId);

            setRecommended(
                ids.map((id) => products.find((p) => p.id === id))
                    .filter((p): p is Product => Boolean(p))
            );

            if (!ids.length) {
                setMessage(
                    "No recommendations found for the selected filters. Try adjusting your preferences."
                );
            }
        } catch (e) {
            setMessage(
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
                        disabled={loading}
                    >
                        {loading ? "Generating..." : "Generate recommendations"}
                    </button>
                </div>
            </section>

            {message && (<div className="notice-state">{message}</div>)}

            {recommended.length > 0 && (
                <section className="recommend-results">
                    <div className="section-title">
                        <div>
                            <span className="eyebrow">YOUR MATCH</span>
                            <h2>Top 5 Recommendations</h2>
                        </div>

                        <span className="result-count">
                            {recommended.length} products
                        </span>
                    </div>

                    <ProductGrid products={recommended} />
                </section>
            )}
        </main>
    );
}
