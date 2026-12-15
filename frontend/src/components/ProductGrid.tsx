import type { Product } from "../types/Product";
import ProductCard from "./ProductCard";

interface Props {
    products: Product[];
    userRatingsMap?: Record<number, number>;
    onRateClick?: (product: Product) => void;
    onSelect?: (product: Product) => void;
}

export default function ProductGrid({
                                        products,
                                        userRatingsMap,
                                        onRateClick,
                                        onSelect,
                                    }: Props) {
    if (products.length === 0) {
        return (
            <div className="empty-state">
                <span>♡</span>
                <h3>No products match your filters</h3>
                <p>Try adjusting the category, price, or skin type filters.</p>
            </div>
        );
    }

    return (
        <div className="product-grid">
            {products.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    userRating={userRatingsMap?.[product.id] ?? 0}
                    onRateClick={onRateClick}
                    onSelect={onSelect}
                />
            ))}
        </div>
    );
}