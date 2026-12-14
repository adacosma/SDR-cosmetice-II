interface Props {
    label?: string;
    brand?: string;
}

export default function ProductPlaceholder({ label, brand }: Props) {
    return (
        <div
            className="product-placeholder"
            aria-label="Product image unavailable"
        >
            <div className="placeholder-orbit" />
            <div className="placeholder-bottle">
                <div className="bottle-cap" />
                <div className="bottle-label">
                    {(brand || "S").slice(0, 1).toUpperCase()}
                </div>
            </div>
            <span>{label || "SKINCARE"}</span>
        </div>
    );
}