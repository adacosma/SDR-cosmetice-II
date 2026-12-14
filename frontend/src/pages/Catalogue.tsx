import { useEffect, useMemo, useState } from "react";
import FilterSidebar, { type Filters } from "../components/FilterSidebar";
import ProductGrid from "../components/ProductGrid";
import { getProducts } from "../services/productService";
import { saveRating } from "../services/ratingService";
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

  useEffect(() => {
    getProducts()
        .then(setProducts)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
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
          "Pentru a evalua produse, trebuie sa fii autentificat. Integrarea autentificarii urmeaza sa fie conectata."
      );
      return;
    }
    try {
      await saveRating(userId, productId, rating);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Nu am putut salva ratingul.");
    }
  };

  return (
      <main className="page-shell">
        <div className="page-heading">
          <div>
            <span className="eyebrow">DESCOPERA PRODUSE</span>
            <h1>
              Catalogul <em>SkinMatch</em>
            </h1>
            <p>Exploreaza produsele si gaseste ce se potriveste rutinei tale.</p>
          </div>
          <span className="result-count">{filtered.length} produse</span>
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
                <div className="loading-state">Se incarca produsele...</div>
            ) : (
                <ProductGrid products={filtered} onRate={rate} />
            )}
          </section>
        </div>
      </main>
  );
}