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
    { value: "Dry", label: "Uscat" },
    { value: "Oily", label: "Gras" },
    { value: "Normal", label: "Normal" },
    { value: "Combination", label: "Mixt" },
    { value: "Sensitive", label: "Sensibil" },
];

export default function FilterSidebar({ filters, categories, onChange }: Props) {
    const update = (key: keyof Filters, value: string) => {
        onChange({ ...filters, [key]: value });
    };

    return (
        <aside className="filter-sidebar">
            <div className="filter-heading">
                <div>
                    <span className="eyebrow">PERSONALIZARE</span>
                    <h2>Filtreaza</h2>
                </div>
                <button
                    type="button"
                    className="text-button"
                    onClick={() =>
                        onChange({ category: "", maxPrice: "", search: "", skinType: "" })
                    }
                >
                    Reseteaza
                </button>
            </div>

            <label className="field-label">
                Cauta un produs
                <input
                    value={filters.search}
                    onChange={(e) => update("search", e.target.value)}
                    placeholder="Ex. cleanser..."
                />
            </label>

            <label className="field-label">
                Categorie
                <select
                    value={filters.category}
                    onChange={(e) => update("category", e.target.value)}
                >
                    <option value="">Toate categoriile</option>
                    {categories.map((category) => (
                        <option key={category} value={category}>
                            {category}
                        </option>
                    ))}
                </select>
            </label>

            <label className="field-label">
                Pret maxim
                <input
                    type="number"
                    min="0"
                    value={filters.maxPrice}
                    onChange={(e) => update("maxPrice", e.target.value)}
                    placeholder="Fara limita"
                />
            </label>

            <div className="field-label">
                Tip de ten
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
                Filtrele sunt aplicate local, in browser, pe produsele incarcate din baza de date.
            </p>
        </aside>
    );
}