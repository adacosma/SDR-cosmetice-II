import { useEffect, useState } from "react";
import RatingStars from "../components/RatingStars";
import {
    getUserProfile,
    updateSkinType,
    type UserProfile,
} from "../services/userService";
import type { SkinType } from "../types/Product";

const skinTypeOptions: { value: SkinType; label: string }[] = [
    { value: "Dry", label: "Dry" },
    { value: "Oily", label: "Oily" },
    { value: "Normal", label: "Normal" },
    { value: "Combination", label: "Combination" },
    { value: "Sensitive", label: "Sensitive" },
];

export default function Profile() {
    const storedUsername = localStorage.getItem("skinmatch_username");
    const userId = Number(localStorage.getItem("skinmatch_user_id"));

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [selectedSkinType, setSelectedSkinType] = useState<SkinType | "">("");
    const [loading, setLoading] = useState<boolean>(Boolean(userId));
    const [savingSkinType, setSavingSkinType] = useState(false);
    const [error, setError] = useState("");
    const [statusMessage, setStatusMessage] = useState("");

    useEffect(() => {
        if (!userId) {
            return;
        }

        let cancelled = false;

        async function loadProfile() {
            try {
                const data = await getUserProfile(userId);
                if (cancelled) return;
                setProfile(data);
                setSelectedSkinType(data.skinType ?? "");
                setError("");
            } catch (e) {
                if (cancelled) return;
                setError(e instanceof Error ? e.message : "Could not load profile.");
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadProfile();

        return () => {
            cancelled = true;
        };
    }, [userId]);

    const handleSaveSkinType = async () => {
        if (!userId || !selectedSkinType) return;

        setSavingSkinType(true);
        setError("");
        setStatusMessage("");

        try {
            const updated = await updateSkinType(userId, selectedSkinType);
            setProfile(updated);
            setSelectedSkinType(updated.skinType ?? selectedSkinType);
            setStatusMessage("Skin type has been updated.");
        } catch (e) {
            setError(
                e instanceof Error ? e.message : "Could not update skin type."
            );
        } finally {
            setSavingSkinType(false);
        }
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
                        <p>
                            Sign in to view your skin type and rated products.
                        </p>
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
            <span className="eyebrow">YOUR PERSONAL SPACE</span>
            <h1>
                My <em>profile.</em>
            </h1>

            {error && <div className="inline-alert">{error}</div>}
            {statusMessage && <div className="notice-state">{statusMessage}</div>}

            {loading ? (
                <div className="loading-state">Loading profile...</div>
            ) : (
                profile && (
                    <>
                        <section className="profile-card">
                            <div className="profile-avatar">♡</div>
                            <div>
                                <h2>
                                    {profile.username || storedUsername || "SkinMatch User"}
                                </h2>
                                <p>{profile.email}</p>
                                <p>Current skin type: {profile.skinType || "Not set"}</p>

                                <div className="skin-type-editor">
                                    <label className="field-label">
                                        Change skin type
                                        <select
                                            value={selectedSkinType}
                                            onChange={(e) =>
                                                setSelectedSkinType(e.target.value as SkinType | "")
                                            }
                                        >
                                            <option value="">Select a skin type</option>
                                            {skinTypeOptions.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                    <button
                                        type="button"
                                        className="text-button"
                                        disabled={!selectedSkinType || savingSkinType}
                                        onClick={handleSaveSkinType}
                                    >
                                        {savingSkinType ? "Saving..." : "Save"}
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
                                    <h3>You haven't rated any products yet</h3>
                                    <p>Go to the catalogue and rate the products you've tried.</p>
                                </div>
                            ) : (
                                <div className="product-grid">
                                    {profile.ratings.map((item) => (
                                        <article className="product-card" key={item.productId}>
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
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )
            )}
        </main>
    );
}