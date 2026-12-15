import { useEffect, useState } from "react";
import ProductDetailsModal from "../components/ProductDetailsModal";
import RatingStars from "../components/RatingStars";
import { getProducts } from "../services/productService";
import {
    getUserProfile,
    updateSkinType,
    type RatedProduct,
    type UserProfile,
} from "../services/userService";
import type { Product, SkinType } from "../types/Product";

const SKIN_TYPES: SkinType[] = [
    "Dry",
    "Oily",
    "Normal",
    "Combination",
    "Sensitive",
];

interface ModalDetails {
    product: Product;
    userRating: number;
    averageRating: number | null;
    ratingCount: number | null;
}

export default function Profile() {
    const userId = Number(localStorage.getItem("skinmatch_user_id")) || 0;
    const storedUsername = localStorage.getItem("skinmatch_username");

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [productsById, setProductsById] = useState<Record<number, Product>>({});
    const [selectedSkinType, setSelectedSkinType] = useState<SkinType | "">("");
    const [modalDetails, setModalDetails] = useState<ModalDetails | null>(null);
    const [loading, setLoading] = useState(Boolean(userId));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => {
        if (!userId) return;

        let active = true;

        Promise.all([
            getUserProfile(userId),
            getProducts().catch(() => [] as Product[]),
        ])
            .then(([profileData, productsList]) => {
                if (!active) return;
                setProfile(profileData);
                setSelectedSkinType(profileData.skinType ?? "");

                const map: Record<number, Product> = {};
                for (const p of productsList) {
                    map[p.id] = p;
                }
                setProductsById(map);
                setError("");
            })
            .catch((e) => {
                if (!active) return;
                setError(e instanceof Error ? e.message : "Could not load profile.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [userId]);

    const handleSaveSkinType = async () => {
        if (!userId || !selectedSkinType || saving) return;

        setSaving(true);
        setError("");
        setNotice("");

        try {
            const updated = await updateSkinType(userId, selectedSkinType);
            setProfile(updated);
            setSelectedSkinType(updated.skinType ?? selectedSkinType);
            setNotice("Skin type has been updated.");
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not update skin type.");
        } finally {
            setSaving(false);
        }
    };

    const openProductModal = (item: RatedProduct) => {
        const fullProduct = productsById[item.productId];

        const fallbackProduct: Product = {
            id: item.productId,
            name: item.name,
            brand: item.brand ?? "",
            label: item.label ?? "",
            price: Number(item.price ?? 0),
            ingredients: null,
            combination: false,
            dry: false,
            normal: false,
            oily: false,
            sensitive: false,
        };

        setModalDetails({
            product: fullProduct ?? fallbackProduct,
            userRating: item.rating,
            averageRating: fullProduct?.averageRating ?? null,
            ratingCount: fullProduct?.ratingCount ?? null,
        });
    };

    if (!userId) {
        return (
            <main className="page-shell profile-page">
                <span className="eyebrow">YOUR PERSONAL SPACE</span>
                <h1>
                    My <em>profile.</em>
                </h1>
                <section className="profile-card">
                    <div className="profile-avatar">♡</div>
                    <div>
                        <h2>{storedUsername || "Welcome to SkinMatch"}</h2>
                        <p>Sign in to view your skin type and rated products.</p>
                    </div>
                </section>
                <div className="notice-state">
                    No authenticated user in the current session.
                </div>
            </main>
        );
    }

    return (
        <main className="page-shell profile-page">
            <div className="section-title">
                <div>
                    <span className="eyebrow">YOUR PERSONAL SPACE</span>
                    <h1>
                        My <em>profile.</em>
                    </h1>
                </div>
            </div>

            {error && <div className="inline-alert">{error}</div>}
            {notice && <div className="notice-state">{notice}</div>}

            {loading ? (
                <div className="loading-state">Loading profile...</div>
            ) : (
                profile && (
                    <>
                        <section className="profile-card">
                            <div className="profile-avatar">♡</div>
                            <div style={{ flex: 1 }}>
                                <div
                                    className="profile-meta"
                                    style={{ display: "grid", gap: "0.5rem", marginBottom: "1.25rem" }}
                                >
                                    <p style={{ margin: 0 }}>
                                        <strong>Username:</strong>{" "}
                                        {profile.username || storedUsername || "SkinMatch User"}
                                    </p>
                                    <p style={{ margin: 0 }}>
                                        <strong>Email:</strong> {profile.email || "-"}
                                    </p>
                                    <p style={{ margin: 0 }}>
                                        <strong>Current skin type:</strong> {profile.skinType || "Not set"}
                                    </p>
                                </div>

                                <div
                                    className="skin-type-editor"
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "flex-end",
                                        gap: "1rem",
                                        flexWrap: "wrap",
                                    }}
                                >
                                    <label className="field-label" style={{ margin: 0 }}>
                                        Change skin type
                                        <select
                                            value={selectedSkinType}
                                            onChange={(e) =>
                                                setSelectedSkinType(e.target.value as SkinType | "")
                                            }
                                            style={{ marginTop: "0.35rem" }}
                                        >
                                            <option value="">Select a skin type</option>
                                            {SKIN_TYPES.map((type) => (
                                                <option key={type} value={type}>
                                                    {type}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <button
                                        type="button"
                                        className="text-button"
                                        style={{ marginLeft: "auto", fontWeight: 600 }}
                                        disabled={!selectedSkinType || saving}
                                        onClick={handleSaveSkinType}
                                    >
                                        {saving ? "Saving..." : "Save"}
                                    </button>
                                </div>
                            </div>
                        </section>

                        <section>
                            <div className="section-title">
                                <div>
                                    <span className="eyebrow">YOUR RATINGS</span>
                                    <h2>Rated products</h2>
                                </div>
                                <span className="result-count">
                                    {profile.ratings.length}{" "}
                                    {profile.ratings.length === 1 ? "product" : "products"}
                                </span>
                            </div>

                            {profile.ratings.length === 0 ? (
                                <div className="empty-state">
                                    <span>♡</span>
                                    <h3>You haven&apos;t rated any products yet</h3>
                                    <p>Go to the catalogue and rate the products you&apos;ve tried.</p>
                                </div>
                            ) : (
                                <div className="product-grid">
                                    {profile.ratings.map((item) => {
                                        const full = productsById[item.productId];
                                        const avg =
                                            full?.averageRating != null &&
                                            !Number.isNaN(Number(full.averageRating))
                                                ? Number(full.averageRating)
                                                : null;
                                        const count = full?.ratingCount ?? null;

                                        return (
                                            <article
                                                className="product-card"
                                                key={item.productId}
                                                onClick={() => openProductModal(item)}
                                                style={{ cursor: "pointer" }}
                                            >
                                                <div className="product-card-content">
                                                    <span className="eyebrow">
                                                        {item.brand || "Brand unavailable"}
                                                    </span>
                                                    <h3>{item.name}</h3>
                                                    <p className="product-category">{item.label}</p>

                                                    <div className="product-card-bottom">
                                                        <strong>
                                                            {item.price != null
                                                                ? Number(item.price).toFixed(2)
                                                                : "-"}
                                                        </strong>
                                                        <span className="price-unit">$</span>
                                                    </div>

                                                    <div className="rate-row">
                                                        <span>Your rating</span>
                                                        <RatingStars value={item.rating} />
                                                    </div>

                                                    <div
                                                        className="rate-row"
                                                        style={{
                                                            display: "flex",
                                                            justifyContent: "space-between",
                                                            alignItems: "center",
                                                        }}
                                                    >
                                                        <span>Overall rating</span>
                                                        <span
                                                            style={{
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                gap: "0.25rem",
                                                                fontWeight: 700,
                                                            }}
                                                        >
                                                            {avg != null ? avg.toFixed(1) : "—"}
                                                            <span
                                                                aria-hidden="true"
                                                                style={{ color: "#D4AF37", fontSize: "1.1rem" }}
                                                            >
                                                                ★
                                                            </span>
                                                            {count != null && (
                                                                <span
                                                                    style={{
                                                                        fontWeight: 400,
                                                                        fontSize: "0.9rem",
                                                                        color: "#5c4a50",
                                                                    }}
                                                                >
                                                                    ({count}{" "}
                                                                    {count === 1 ? "rating" : "ratings"})
                                                                </span>
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    </>
                )
            )}

            <ProductDetailsModal
                product={modalDetails?.product ?? null}
                userRating={modalDetails?.userRating ?? null}
                averageRating={modalDetails?.averageRating ?? null}
                ratingCount={modalDetails?.ratingCount ?? null}
                onClose={() => setModalDetails(null)}
            />
        </main>
    );
}