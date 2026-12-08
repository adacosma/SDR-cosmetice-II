import hashlib
import os
import random
from pathlib import Path
import psycopg2
from dotenv import load_dotenv

project_root = Path(__file__).resolve().parent.parent
load_dotenv(project_root / ".env")

DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "database": os.getenv("DB_NAME", "skincare_products"),
    "user": os.getenv("DB_USER", "postgres"),
    "password": os.getenv("DB_PASSWORD", ""),
    "port": int(os.getenv("DB_PORT", "5432")),
}

RANDOM_SEED = 42
NUM_USERS = 200
PLAIN_PASSWORD = "password123"

FIRST_NAMES = [
    "ana", "elena", "maria", "ioana", "andreea", "diana", "raluca", "bianca", "teodora", "alexandra",
    "sorina", "camelia", "monica", "claudia", "denisa", "georgiana", "simona", "laura", "adriana", "madalina",
    "mihai", "alex", "andrei", "ionut", "vlad", "cristian", "bogdan", "razvan", "stefan", "dragos",
    "adrian", "florin", "cosmin", "gabriel", "daniel", "marius", "paul", "catalin", "victor", "sebastian",
]

LAST_NAMES = [
    "popescu", "ionescu", "popa", "radu", "dumitru", "stan", "stoica", "gheorghe", "rusu", "matei",
    "ciobanu", "florea", "barbu", "toma", "marin", "constantin", "stefanescu", "iliescu", "lungu", "dobre",
    "nistor", "moldovan", "sava", "munteanu", "badea", "lazar", "enache", "tudor", "voicu", "serban",
]

SKIN_TYPES = [
    "Dry",
    "Oily",
    "Normal",
    "Combination",
    "Sensitive",
]

random.seed(RANDOM_SEED)


def hash_password(plain_password: str) -> str:
    return hashlib.sha256(plain_password.encode("utf-8")).hexdigest()


def generate_users(count: int = NUM_USERS, plain_password: str = PLAIN_PASSWORD):
    combos = [(fn, ln) for fn in FIRST_NAMES for ln in LAST_NAMES]

    if len(combos) < count:
        raise ValueError(f"Nu sunt suficiente combinatii unice de nume pentru {count} utilizatori.")

    selected_combos = random.sample(combos, count)
    password_hash = hash_password(plain_password)

    users = []
    for idx, (first_name, last_name) in enumerate(selected_combos, start=1):
        username = f"{first_name}.{last_name}"
        email = f"{first_name}.{last_name}@example.com"
        skin_type = SKIN_TYPES[(idx - 1) % len(SKIN_TYPES)]
        users.append((idx, username, email, password_hash, skin_type))

    return users


def main():
    connection = None

    try:
        connection = psycopg2.connect(**DB_CONFIG)
        cursor = connection.cursor()

        users = generate_users(NUM_USERS, PLAIN_PASSWORD)

        cursor.executemany("""
            INSERT INTO public.users (id, username, email, password_hash, skin_type)
            OVERRIDING SYSTEM VALUE
            VALUES (%s, %s, %s, %s, %s)
            ON CONFLICT (id) DO NOTHING;
        """, users)

        inserted = cursor.rowcount

        cursor.execute("""
            SELECT setval(
                pg_get_serial_sequence('public.users', 'id'),
                COALESCE((SELECT MAX(id) FROM public.users), 1),
                true
            );
        """)

        connection.commit()

        print(f"Generated users: {len(users)}")

        cursor.execute("""
            SELECT COUNT(*)
            FROM public.users;
        """)

        total = cursor.fetchone()[0]
        print(f"Users added in database: {total}")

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