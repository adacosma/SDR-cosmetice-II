from pathlib import Path
import pandas as pd


def preprocess_cosmetics(input_path: Path, output_path: Path) -> pd.DataFrame:
    df = pd.read_csv(input_path)
    initial_rows = len(df)

    df = df.drop_duplicates().reset_index(drop=True)
    removed_duplicates = initial_rows - len(df)

    rating_cols = [col for col in ["Rank", "Rating", "rating"] if col in df.columns]
    df = df.drop(columns=rating_cols)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(output_path, index=False)

    print(f"Randuri initiale: {initial_rows}")
    print(f"Duplicate eliminate: {removed_duplicates}")
    print(f"Coloane eliminate: {rating_cols}")
    print(f"Dimensiune finala: {df.shape[0]} randuri x {df.shape[1]} coloane")

    return df


if __name__ == "__main__":
    project_root = Path(__file__).resolve().parent.parent
    raw_file = project_root / "data" / "cosmetics.csv"
    clean_file = project_root / "data" / "cosmetics_preprocessed.csv"

    preprocess_cosmetics(raw_file, clean_file)