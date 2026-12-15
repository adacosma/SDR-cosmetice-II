import { useEffect, useMemo, useState } from "react";
import FilterSidebar, { type Filters } from "../components/FilterSidebar";
import ProductDetailsModal from "../components/ProductDetailsModal";
import ProductGrid from "../components/ProductGrid";
import RateProductModal from "../components/RateProductModal";
import { getProducts } from "../services/productService";
import { saveRating } from "../services/ratingService";
import { getUserProfile } from "../services/userService";
import type { Product, SkinType } from "../types/Product";

const PAGE_SIZE = 24;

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
    const [rateTarget, setRateTarget] = useState<Product | null>(null);
    const [userRatingsMap, setUserRatingsMap] = useState<Record<number, number>>({});
    const [page, setPage] = useState(1);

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

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);

    const pageItems = useMemo(
        () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
        [filtered, currentPage]
    );

    const handleFiltersChange = (next: Filters) => {
        setFilters(next);
        setPage(1);
    };

    const goToPage = (p: number) => {
        setPage(p);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const rate = async (productId: number, rating: number) => {
        const userId = Number(localStorage.getItem("skinmatch_user_id"));
        if (!userId) {
            setError("To rate products, you must be signed in.");
            return;
        }
        setError("");
        try {
            await saveRating(userId, productId, rating);

            const previous = userRatingsMap[productId];

            setProducts((prev) =>
                prev.map((p) => {
                    if (p.id !== productId) return p;

                    const count = Number(p.ratingCount ?? 0);
                    const sum = Number(p.averageRating ?? 0) * count;

                    if (previous && count > 0) {
                        // a mai notat produsul: inlocuieste vechiul rating
                        return { ...p, averageRating: (sum - previous + rating) / count };
                    }
                    // rating nou: intra in medie
                    return {
                        ...p,
                        averageRating: (sum + rating) / (count + 1),
                        ratingCount: count + 1,
                    };
                })
            );

            setUserRatingsMap((prev) => ({ ...prev, [productId]: rating }));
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
                    onChange={handleFiltersChange}
                />
                <section className="catalog-results">
                    {error && <div className="inline-alert">{error}</div>}
                    {loading ? (
                        <div className="loading-state">Loading products...</div>
                    ) : (
                        <>
                            <ProductGrid
                                products={pageItems}
                                userRatingsMap={userRatingsMap}
                                onRateClick={setRateTarget}
                                onSelect={(product) => setSelectedProduct(product)}
                            />

                            {totalPages > 1 && (
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        gap: "1rem",
                                        marginTop: "1.5rem",
                                    }}
                                >
                                    <button
                                        type="button"
                                        className="text-button"
                                        disabled={currentPage === 1}
                                        onClick={() => goToPage(currentPage - 1)}
                                    >
                                        ← Previous
                                    </button>
                                    <span>
                                        Page {currentPage} / {totalPages}
                                    </span>
                                    <button
                                        type="button"
                                        className="text-button"
                                        disabled={currentPage === totalPages}
                                        onClick={() => goToPage(currentPage + 1)}
                                    >
                                        Next →
                                    </button>
                                </div>
                            )}
                        </>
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

            <RateProductModal
                product={rateTarget}
                onClose={() => setRateTarget(null)}
                onSubmit={rate}
            />
        </main>
    );
}

