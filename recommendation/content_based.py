
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def get_content_scores(user_id, candidate_products, ratings, all_products):

    products_with_ingredients = [
        product for product in all_products
        if product.get("ingredients")
        and str(product["ingredients"]).strip()
    ]

    if len(products_with_ingredients) < 2:
        return {}

    product_ids = [int(product["id"]) for product in products_with_ingredients]
    ingredients = [str(product["ingredients"]) for product in products_with_ingredients]

    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf_matrix = vectorizer.fit_transform(ingredients)

    index_by_id = {
        product_id: index
        for index, product_id in enumerate(product_ids)
    }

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

    scores = {}

    for candidate in candidate_products:

        candidate_id = int(candidate["id"])

        if candidate_id not in index_by_id:
            continue

        candidate_index = index_by_id[candidate_id]

        weighted_sum = 0.0
        total_weight = 0.0

        for rated_id, rating in rated_products:
            rated_index = index_by_id[rated_id]
            similarity = cosine_similarity(tfidf_matrix[candidate_index], tfidf_matrix[rated_index])[0][0]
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
