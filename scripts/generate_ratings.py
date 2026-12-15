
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
    selected_products = {user["id"]: set() for user in users}

    for skin_type in skin_types:
        compatible = get_compatible_products(products, skin_type)

        if not compatible:
            compatible = products

        common_count = min(10, len(compatible))
        common_products[skin_type] = random.sample(compatible, common_count)

        for product in compatible:
            base_scores[(skin_type, product["id"])] = random.uniform(1, 5)

    # Add common products for users with the same skin type
    for user in users:
        user_id = user["id"]
        skin_type = user["skin_type"]

        for product in common_products[skin_type]:
            selected_products[user_id].add(product["id"])

    # Ensure every product receives at least one rating
    for product in products:
        product_id = product["id"]

        if any(product_id in selected for selected in selected_products.values()):
            continue

        compatible_users = [
            user for user in users
            if product in get_compatible_products(products, user["skin_type"])
        ]

        if not compatible_users:
            compatible_users = users

        if compatible_users:
            compatible_users.sort(
                key=lambda user: len(selected_products[user["id"]])
            )

            min_count = len(selected_products[compatible_users[0]["id"]])

            least_loaded = [
                user for user in compatible_users
                if len(selected_products[user["id"]]) == min_count
            ]

            user = random.choice(least_loaded)
            selected_products[user["id"]].add(product_id)

    # Complete each user's ratings
    for user in users:
        user_id = user["id"]
        skin_type = user["skin_type"]

        compatible = get_compatible_products(products, skin_type)

        if not compatible:
            compatible = products

        target_count = random.randint(MIN_RATINGS, MAX_RATINGS)

        selected_ids = selected_products[user_id]

        extra_candidates = [
            product for product in compatible
            if product["id"] not in selected_ids
        ]

        extra_count = min(
            max(0, target_count - len(selected_ids)),
            len(extra_candidates)
        )

        extra_products = random.sample(extra_candidates, extra_count)

        for product in extra_products:
            selected_ids.add(product["id"])

    # Generate rating values
    for user in users:
        user_id = user["id"]
        skin_type = user["skin_type"]

        user_bias = random.uniform(-0.4, 0.4)

        for product_id in selected_products[user_id]:

            base_score = base_scores.get(
                (skin_type, product_id),
                random.uniform(1, 5)
            )

            score = base_score + user_bias + random.gauss(0, 0.8)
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

        cursor.execute("DELETE FROM ratings;")

        cursor.executemany("""
            INSERT INTO ratings (user_id, product_id, rating)
            VALUES (%s, %s, %s)
            ON CONFLICT (user_id, product_id) DO NOTHING;
        """, ratings)

        inserted = cursor.rowcount

        connection.commit()

        print(f"Ratings: {inserted}")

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
