import type { Product } from "../types/Product";
import ProductPlaceholder from "./ProductPlaceholder";
import RatingStars from "./RatingStars";

interface Props {
    product: Product;
    onRate?: (productId: number, rating: number) => void;
}

export default function ProductCard({ product, onRate }: Props) {
    return (
        <article className="product-card">
            <ProductPlaceholder label={product.label} brand={product.brand} />
            <div className="product-card-content">
                <span className="eyebrow">{product.brand || "Brand indisponibil"}</span>
                <h3>{product.name}</h3>
                <p className="product-category">{product.label}</p>
                <div className="product-card-bottom">
                    <strong>{Number(product.price).toFixed(2)}</strong>
                    <span className="price-unit">- $</span>
                </div>
                {onRate && (
                    <div className="rate-row">
                        <span>Evalueaza</span>
                        <RatingStars
                            value={0}
                            onChange={(rating) => onRate(product.id, rating)}
                        />
                    </div>
                )}
            </div>
        </article>
    );
}