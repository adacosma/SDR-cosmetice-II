
from collections import defaultdict
from math import sqrt


MIN_COMMON_RATINGS = 2


def pearson_similarity(ratings_a, ratings_b):

    common_products = set(ratings_a) & set(ratings_b)

    if len(common_products) < MIN_COMMON_RATINGS:
        return 0.0

    values_a = [
        ratings_a[product_id]
        for product_id in common_products
    ]

    values_b = [
        ratings_b[product_id]
        for product_id in common_products
    ]

    mean_a = sum(values_a) / len(values_a)
    mean_b = sum(values_b) / len(values_b)

    numerator = sum(
        (ratings_a[product_id] - mean_a) *
        (ratings_b[product_id] - mean_b)
        for product_id in common_products
    )

    denominator_a = sqrt(
        sum((value - mean_a) ** 2 for value in values_a)
    )

    denominator_b = sqrt(
        sum((value - mean_b) ** 2 for value in values_b)
    )

    denominator = denominator_a * denominator_b

    if denominator == 0:
        return 0.0

    return numerator / denominator


def get_collaborative_scores(user_id, candidate_products, ratings):

    user_item = defaultdict(dict)

    for rating in ratings:

        user_item[int(rating["user_id"])][
            int(rating["product_id"])
        ] = int(rating["rating"])

    user_id = int(user_id)

    target_ratings = user_item.get(user_id, {})

    if not target_ratings:
        return {}

    target_mean = sum(target_ratings.values()) / len(target_ratings)

    neighbors = []

    for other_user_id, other_ratings in user_item.items():

        if other_user_id == user_id:
            continue

        similarity = pearson_similarity(
            target_ratings,
            other_ratings
        )

        if similarity > 0:
            neighbors.append((other_user_id, similarity))

    scores = {}

    for product in candidate_products:

        product_id = int(product["id"])

        if product_id in target_ratings:
            continue

        numerator = 0.0
        denominator = 0.0

        for neighbor_id, similarity in neighbors:

            neighbor_ratings = user_item[neighbor_id]

            if product_id not in neighbor_ratings:
                continue

            neighbor_mean = (
                sum(neighbor_ratings.values()) /
                len(neighbor_ratings)
            )

            numerator += similarity * (
                neighbor_ratings[product_id] - neighbor_mean
            )

            denominator += abs(similarity)

        if denominator == 0:
            continue

        predicted_rating = (
            target_mean + numerator / denominator
        )

        predicted_rating = max(
            1.0,
            min(5.0, predicted_rating)
        )

        scores[product_id] = (
            predicted_rating - 1.0
        ) / 4.0

    return scores
