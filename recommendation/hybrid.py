
from recommendation.database import (
    fetch_user,
    fetch_products,
    fetch_ratings
)

from recommendation.content_based import get_content_scores
from recommendation.collaborative import get_collaborative_scores


def get_recommendations(user_id, candidate_product_ids, limit=5):

    user = fetch_user(user_id)

    if user is None:
        raise ValueError("User doesn't exist.")

    products = fetch_products()
    ratings = fetch_ratings()

    candidate_ids = set(
        int(product_id)
        for product_id in candidate_product_ids
    )

    candidate_products = [
        product for product in products
        if int(product["id"]) in candidate_ids
    ]

    rated_ids = {
        int(rating["product_id"])
        for rating in ratings
        if int(rating["user_id"]) == int(user_id)
    }

    candidate_products = [
        product for product in candidate_products
        if int(product["id"]) not in rated_ids
    ]

    if not candidate_products:
        return []

    content_scores = get_content_scores(
        user_id,
        candidate_products,
        ratings,
        products
    )

    collaborative_scores = get_collaborative_scores(
        user_id,
        candidate_products,
        ratings
    )

    recommendations = []

    for product in candidate_products:

        product_id = int(product["id"])

        content_score = content_scores.get(product_id)
        collaborative_score = collaborative_scores.get(product_id)

        if content_score is not None and collaborative_score is not None:

            final_score = (
                0.5 * content_score +
                0.5 * collaborative_score
            )

            method = "hybrid"

        elif content_score is not None:

            final_score = content_score
            method = "content_based"

        elif collaborative_score is not None:

            final_score = collaborative_score
            method = "collaborative"

        else:
            continue

        result = dict(product)

        result["content_score"] = (
            round(content_score, 4)
            if content_score is not None else None
        )

        result["collaborative_score"] = (
            round(collaborative_score, 4)
            if collaborative_score is not None else None
        )

        result["final_score"] = round(final_score, 4)
        result["recommendation_method"] = method

        recommendations.append(result)

    recommendations.sort(
        key=lambda product: product["final_score"],
        reverse=True
    )

    return recommendations[:limit]
