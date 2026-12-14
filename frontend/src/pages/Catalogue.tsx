import { useEffect, useMemo, useState } from "react";
import FilterSidebar, { type Filters } from "../components/FilterSidebar";
import ProductDetailsModal from "../components/ProductDetailsModal";
import ProductGrid from "../components/ProductGrid";
import { getProducts } from "../services/productService";
import { saveRating } from "../services/ratingService";
import { getUserProfile } from "../services/userService";
import type { Product, SkinType } from "../types/Product";

const initialFilters: Filters = {
    category: "",
    maxPrice: "",
    search: "",
    skinType: "",
};

const skinFlags: Record<SkinType, keyof Product> = {
    Dry: "dry",
    Oily: "oily",
    Normal: "normal",
    Combination: "combination",
    Sensitive: "sensitive",
};

export default function Catalogue() {
    const [products, setProducts] = useState<Product[]>([]);
    const [filters, setFilters] = useState(initialFilters);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [userRatingsMap, setUserRatingsMap] = useState<Record<number, number>>({});

    useEffect(() => {
        getProducts()
            .then(setProducts)
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));

        const userId = Number(localStorage.getItem("skinmatch_user_id"));
        if (userId) {
            getUserProfile(userId)
                .then((profile) => {
                    const map: Record<number, number> = {};
                    for (const r of profile.ratings) {
                        map[r.productId] = r.rating;
                    }
                    setUserRatingsMap(map);
                })
                .catch(() => {
                    // ignore if profile ratings fail to load
                });
        }
    }, []);

    const categories = useMemo(
        () => [...new Set(products.map((p) => p.label).filter(Boolean))].sort(),
        [products]
    );

    const filtered = useMemo(
        () =>
            products.filter((p) => {
                const query = filters.search.trim().toLowerCase();
                const matchesText =
                    !query ||
                    `${p.name} ${p.brand} ${p.label} ${p.ingredients ?? ""}`
                        .toLowerCase()
                        .includes(query);
                const matchesCategory = !filters.category || p.label === filters.category;
                const matchesPrice =
                    !filters.maxPrice || Number(p.price) <= Number(filters.maxPrice);
                const matchesSkin =
                    !filters.skinType ||
                    p[skinFlags[filters.skinType]] === true ||
                    (!p.dry && !p.oily && !p.normal && !p.combination && !p.sensitive) ||
                    (p.dry && p.oily && p.normal && p.combination && p.sensitive);
                return matchesText && matchesCategory && matchesPrice && matchesSkin;
            }),
        [products, filters]
    );

    const rate = async (productId: number, rating: number) => {
        const userId = Number(localStorage.getItem("skinmatch_user_id"));
        if (!userId) {
            setError(
                "To rate products, you must be signed in. Authentication integration is coming soon."
            );
            return;
        }
        setError("");
        try {
            await saveRating(userId, productId, rating);
            setUserRatingsMap((prev) => ({ ...prev, [productId]: rating }));
            const updatedProducts = await getProducts();
            setProducts(updatedProducts);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not save rating.");
        }
    };

    return (
        <main className="page-shell">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">DISCOVER PRODUCTS</span>
                    <h1>
                        The <em>SkinMatch</em> Catalogue
                    </h1>
                    <p>Explore products and find what fits your routine.</p>
                </div>
                <span className="result-count">
                    {filtered.length} {filtered.length === 1 ? "product" : "products"}
                </span>
            </div>

            <div className="catalog-layout">
                <FilterSidebar
                    filters={filters}
                    categories={categories}
                    onChange={setFilters}
                />
                <section className="catalog-results">
                    {error && <div className="inline-alert">{error}</div>}
                    {loading ? (
                        <div className="loading-state">Loading products...</div>
                    ) : (
                        <ProductGrid
                            products={filtered}
                            userRatingsMap={userRatingsMap}
                            onRate={rate}
                            onSelect={(product) => setSelectedProduct(product)}
                        />
                    )}
                </section>
            </div>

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