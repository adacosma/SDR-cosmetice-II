import type { Product } from "../types/Product";
import ProductCard from "./ProductCard";

interface Props {
    products: Product[];
    onRate?: (productId: number, rating: number) => void;
}

export default function ProductGrid({ products, onRate }: Props) {
    if (!products.length) {
        return (
            <div className="empty-state">
                <span>♡</span>
                <h3>No products found</h3>
                <p>Try adjusting the selected filters.</p>
            </div>
        );
    }

    return (
        <div className="product-grid">
            {products.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    onRate={onRate}
                />
            ))}
        </div>
    );
}