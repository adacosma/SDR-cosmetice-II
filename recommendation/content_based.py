
from functools import lru_cache

from sklearn.feature_extraction.text import TfidfVectorizer


@lru_cache(maxsize=1)
def build_tfidf_matrix(products_data):
    product_ids = [product[0] for product in products_data]
    ingredients = [product[1] for product in products_data]

    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf_matrix = vectorizer.fit_transform(ingredients)

    index_by_id = {
        product_id: index
        for index, product_id in enumerate(product_ids)
    }

    return tfidf_matrix, index_by_id


def get_content_scores(user_id, candidate_products, ratings, all_products):

    products_with_ingredients = [
        product for product in all_products
        if product.get("ingredients")
        and str(product["ingredients"]).strip()
    ]

    if len(products_with_ingredients) < 2:
        return {}

    products_data = tuple(
        (
            int(product["id"]),
            str(product["ingredients"])
        )
        for product in products_with_ingredients
    )

    tfidf_matrix, index_by_id = build_tfidf_matrix(products_data)

    user_ratings = {
        int(rating["product_id"]): int(rating["rating"])
        for rating in ratings
        if int(rating["user_id"]) == int(user_id)
    }

    rated_products = [
        (product_id, rating)
        for product_id, rating in user_ratings.items()
        if rating != 3 and product_id in index_by_id
    ]

    if not rated_products:
        return {}

    valid_candidates = [
        candidate for candidate in candidate_products
        if int(candidate["id"]) in index_by_id
    ]

    if not valid_candidates:
        return {}

    candidate_indices = [
        index_by_id[int(candidate["id"])]
        for candidate in valid_candidates
    ]

    rated_indices = [
        index_by_id[product_id]
        for product_id, rating in rated_products
    ]

    similarities = (
        tfidf_matrix[candidate_indices]
        @ tfidf_matrix[rated_indices].T
    ).toarray()

    scores = {}

    for candidate_index, candidate in enumerate(valid_candidates):

        candidate_id = int(candidate["id"])

        weighted_sum = 0.0
        total_weight = 0.0

        for rated_index, (rated_id, rating) in enumerate(rated_products):
            similarity = similarities[candidate_index][rated_index]
            weight = rating - 3

            weighted_sum += similarity * weight
            total_weight += abs(weight)

        if total_weight > 0:
            raw_score = weighted_sum / total_weight

            scores[candidate_id] = max(
                0.0,
                min(1.0, (raw_score + 1.0) / 2.0)
            )

    return scores
