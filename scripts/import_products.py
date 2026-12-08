
import csv
from pathlib import Path
import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

DB_CONFIG = {
    "host": os.getenv("DB_HOST"),
    "database": os.getenv("DB_NAME"),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD"),
    "port": os.getenv("DB_PORT")
}

CSV_PATH = Path(__file__).resolve().parent.parent / "data" / "cosmetics_preprocessed.csv"


def parse_boolean(value):
    return value.strip() == "1"


def parse_price(value):
    if value is None or str(value).strip() == "":
        return None
    return float(value)


def main():
    if not CSV_PATH.exists():
        print(f"Path not found {CSV_PATH}")
        return

    with open(CSV_PATH, "r", encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file)

        if not reader.fieldnames:
            return

        rows = list(reader)

    products = []

    for row in rows:
        row = {
            key.strip().lower(): value
            for key, value in row.items()
            if key is not None
        }

        products.append((
            row.get("label") or None,
            row.get("brand") or None,
            row.get("name") or None,
            parse_price(row.get("price")),
            row.get("ingredients") or None,
            parse_boolean(row.get("combination")),
            parse_boolean(row.get("dry")),
            parse_boolean(row.get("normal")),
            parse_boolean(row.get("oily")),
            parse_boolean(row.get("sensitive"))
        ))

    connection = psycopg2.connect(**DB_CONFIG)

    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT COUNT(*) FROM products")
            existing_count = cursor.fetchone()[0]

            if existing_count > 0:
                print(f"Tabel has {existing_count} products.")
                return

            insert_query = """
                INSERT INTO products (
                    label,
                    brand,
                    name,
                    price,
                    ingredients,
                    combination,
                    dry,
                    normal,
                    oily,
                    sensitive
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """

            cursor.executemany(insert_query, products)

        connection.commit()
        print(f"Imported {len(products)} products.")

    except Exception as error:
        connection.rollback()
        print(f"Error {error}")

    finally:
        connection.close()


if __name__ == "__main__":
    main()
