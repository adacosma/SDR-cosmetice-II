import type { SkinType } from "../types/Product";

export interface Filters {
    category: string;
    maxPrice: string;
    search: string;
    skinType: SkinType | "";
}

interface Props {
    filters: Filters;
    categories: string[];
    onChange: (filters: Filters) => void;
}

const skinTypes: { value: SkinType; label: string }[] = [
    { value: "Dry", label: "Dry" },
    { value: "Oily", label: "Oily" },
    { value: "Normal", label: "Normal" },
    { value: "Combination", label: "Combination" },
    { value: "Sensitive", label: "Sensitive" },
];

export default function FilterSidebar({ filters, categories, onChange }: Props) {
    const update = (key: keyof Filters, value: string) => {
        onChange({ ...filters, [key]: value });
    };

    return (
        <aside className="filter-sidebar">
            <div className="filter-heading">
                <div>
                    <span className="eyebrow">CUSTOMIZE</span>
                    <h2>Filter</h2>
                </div>
                <button
                    type="button"
                    className="text-button"
                    onClick={() =>
                        onChange({ category: "", maxPrice: "", search: "", skinType: "" })
                    }
                >
                    Reset
                </button>
            </div>

            <label className="field-label">
                Search a product
                <input
                    value={filters.search}
                    onChange={(e) => update("search", e.target.value)}
                    placeholder="E.g. cleanser..."
                />
            </label>

            <label className="field-label">
                Category
                <select
                    value={filters.category}
                    onChange={(e) => update("category", e.target.value)}
                >
                    <option value="">All categories</option>
                    {categories.map((category) => (
                        <option key={category} value={category}>
                            {category}
                        </option>
                    ))}
                </select>
            </label>

            <label className="field-label">
                Max price
                <input
                    type="number"
                    min="0"
                    value={filters.maxPrice}
                    onChange={(e) => update("maxPrice", e.target.value)}
                    placeholder="No limit"
                />
            </label>

            <div className="field-label">
                Skin type
                <div className="skin-options">
                    {skinTypes.map((skin) => (
                        <button
                            type="button"
                            key={skin.value}
                            className={
                                filters.skinType === skin.value
                                    ? "skin-option selected"
                                    : "skin-option"
                            }
                            onClick={() =>
                                update("skinType", filters.skinType === skin.value ? "" : skin.value)
                            }
                        >
                            {skin.label}
                        </button>
                    ))}
                </div>
            </div>

            <p className="filter-note">
                Filters are applied locally in the browser to products loaded from the database.
            </p>
        </aside>
    );
}