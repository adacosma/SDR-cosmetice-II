
from recommendation.database import (
    fetch_user,
    fetch_products,
    fetch_ratings
)
from recommendation.content_based import get_content_scores
from recommendation.collaborative import get_collaborative_scores


RATING_WEIGHT = 0.10
MIN_VOTES = 5


def get_rating_scores(candidate_products, ratings):
    product_stats = {}

    all_ratings = []

    for rating in ratings:
        product_id = int(rating["product_id"])
        value = float(rating["rating"])

        all_ratings.append(value)

        if product_id not in product_stats:
            product_stats[product_id] = []

        product_stats[product_id].append(value)

    global_average = (
        sum(all_ratings) / len(all_ratings)
        if all_ratings else 3.0
    )

    scores = {}

    for product in candidate_products:
        product_id = int(product["id"])
        product_ratings = product_stats.get(product_id, [])

        count = len(product_ratings)

        average = (
            sum(product_ratings) / count
            if count else global_average
        )

        weighted_average = (
            count * average + MIN_VOTES * global_average
        ) / (count + MIN_VOTES)

        scores[product_id] = (weighted_average - 1.0) / 4.0

    return scores


def get_recommendations(user_id, candidate_product_ids, limit=5):
    user = fetch_user(user_id)

    if user is None:
        raise ValueError("User doesn't exist.")

    products = fetch_products()
    ratings = fetch_ratings()

    candidate_ids = set(int(product_id) for product_id in candidate_product_ids)

    candidate_products = [
        product for product in products
        if int(product["id"]) in candidate_ids
    ]

    user_ratings = {}
    rated_ids = set()

    for rating in ratings:
        if int(rating["user_id"]) == int(user_id):
            product_id = int(rating["product_id"])
            rated_ids.add(product_id)
            user_ratings[product_id] = int(rating["rating"])

    candidate_products = [
        product for product in candidate_products
        if int(product["id"]) not in rated_ids
    ]

    if not candidate_products:
        return []

    rating_scores = get_rating_scores(candidate_products, ratings)

    if not user_ratings:
        recommendations = []

        for product in candidate_products:
            product_id = int(product["id"])
            rating_score = rating_scores[product_id]

            result = dict(product)
            result["content_score"] = None
            result["collaborative_score"] = None
            result["rating_score"] = round(rating_score, 4)
            result["final_score"] = round(rating_score, 4)
            result["recommendation_method"] = "cold_start"

            recommendations.append(result)

        recommendations.sort(
            key=lambda product: product["final_score"],
            reverse=True
        )

        return recommendations[:limit]

    content_scores = get_content_scores(
        user_id, candidate_products, ratings, products
    )

    collaborative_scores = get_collaborative_scores(
        user_id, candidate_products, ratings
    )

    recommendations = []

    for product in candidate_products:
        product_id = int(product["id"])

        content_score = content_scores.get(product_id)
        collaborative_score = collaborative_scores.get(product_id)
        rating_score = rating_scores[product_id]

        if content_score is not None and collaborative_score is not None:
            personalized_score = (
                0.5 * content_score + 0.5 * collaborative_score
            )
            final_score = (
                (1 - RATING_WEIGHT) * personalized_score
                + RATING_WEIGHT * rating_score
            )
            method = "hybrid"

        elif content_score is not None:
            final_score = (
                (1 - RATING_WEIGHT) * content_score
                + RATING_WEIGHT * rating_score
            )
            method = "content_based"

        elif collaborative_score is not None:
            final_score = (
                (1 - RATING_WEIGHT) * collaborative_score
                + RATING_WEIGHT * rating_score
            )
            method = "collaborative"

        else:
            final_score = rating_score
            method = "rating_based"

        result = dict(product)
        result["content_score"] = (
            round(content_score, 4)
            if content_score is not None else None
        )
        result["collaborative_score"] = (
            round(collaborative_score, 4)
            if collaborative_score is not None else None
        )
        result["rating_score"] = round(rating_score, 4)
        result["final_score"] = round(final_score, 4)
        result["recommendation_method"] = method

        recommendations.append(result)

    recommendations.sort(
        key=lambda product: product["final_score"],
        reverse=True
    )

    return recommendations[:limit]
