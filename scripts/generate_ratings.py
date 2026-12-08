
import psycopg2
import random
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

RANDOM_SEED = 42
MIN_RATINGS = 10
MAX_RATINGS = 20

random.seed(RANDOM_SEED)


def get_compatible_products(products, skin_type):
    compatible = []

    for product in products:
        values = [
            product["combination"],
            product["dry"],
            product["normal"],
            product["oily"],
            product["sensitive"]
        ]

        universal = all(values) or not any(values)

        if universal or product[skin_type.lower()]:
            compatible.append(product)

    return compatible


def generate_ratings(users, products):
    ratings = []

    skin_types = [
        "Dry",
        "Oily",
        "Normal",
        "Combination",
        "Sensitive"
    ]

    common_products = {}
    base_scores = {}

    for skin_type in skin_types:
        compatible = get_compatible_products(products, skin_type)

        if not compatible:
            compatible = products

        common_count = min(10, len(compatible))
        common_products[skin_type] = random.sample(compatible, common_count)

        for product in compatible:
            base_scores[(skin_type, product["id"])] = random.uniform(1, 5)

    for user in users:
        user_id = user["id"]
        skin_type = user["skin_type"]

        compatible = get_compatible_products(products, skin_type)

        if not compatible:
            compatible = products

        common = common_products[skin_type]

        extra_count = random.randint(0, 10)

        extra_candidates = [p for p in compatible if p["id"] not in {x["id"] for x in common}]

        extra_count = min(extra_count, len(extra_candidates))
        extra_products = random.sample(extra_candidates, extra_count)

        selected_products = common + extra_products

        user_bias = random.uniform(-0.4, 0.4)

        for product in selected_products:
            product_id = product["id"]

            base_score = base_scores.get((skin_type, product_id), random.uniform(1, 5))
            score = (base_score + user_bias + random.gauss(0, 0.8))

            rating = max(1, min(5, round(score)))

            ratings.append((user_id, product_id, rating))

    return ratings


def main():
    connection = None

    try:
        connection = psycopg2.connect(**DB_CONFIG)
        cursor = connection.cursor()

        cursor.execute("""
            SELECT id, skin_type
            FROM users
            ORDER BY id;
        """)

        users = [{"id": row[0], "skin_type": row[1]} for row in cursor.fetchall()]

        cursor.execute("""
            SELECT
                id,
                combination,
                dry,
                normal,
                oily,
                sensitive
            FROM products
            ORDER BY id;
        """)

        products = [
            {
                "id": row[0],
                "combination": row[1],
                "dry": row[2],
                "normal": row[3],
                "oily": row[4],
                "sensitive": row[5]
            }
            for row in cursor.fetchall()
        ]

        print(f"Users: {len(users)}")
        print(f"Products: {len(products)}")

        ratings = generate_ratings(users, products)

        cursor.executemany("""
            INSERT INTO ratings (user_id, product_id, rating)
            VALUES (%s, %s, %s)
            ON CONFLICT (user_id, product_id) DO NOTHING;
        """, ratings)

        inserted = cursor.rowcount

        connection.commit()

        print(f"Ratings: {inserted}")
        print(f"Ratings ignored: {len(ratings) - inserted}")

        cursor.execute("""
            SELECT COUNT(*)
            FROM ratings;
        """)

        total = cursor.fetchone()[0]

        print(f"Total ratings: {total}")

        cursor.close()

    except Exception as error:
        if connection:
            connection.rollback()

        print(f"Error: {error}")

    finally:
        if connection:
            connection.close()


if __name__ == "__main__":
    main()
