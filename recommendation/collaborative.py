from collections import defaultdict
from math import sqrt


MIN_COMMON_RATINGS = 5

SIGNIFICANCE_CAP = 10


SHRINKAGE = 1.0


MIN_VOTERS = 2


def pearson_similarity(ratings_a, ratings_b):
    common_products = set(ratings_a) & set(ratings_b)

    if len(common_products) < MIN_COMMON_RATINGS:
        return 0.0

    values_a = [ratings_a[product_id] for product_id in common_products]
    values_b = [ratings_b[product_id] for product_id in common_products]

    mean_a = sum(values_a) / len(values_a)
    mean_b = sum(values_b) / len(values_b)

    numerator = sum(
        (ratings_a[product_id] - mean_a)
        * (ratings_b[product_id] - mean_b)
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

    significance = min(len(common_products), SIGNIFICANCE_CAP) / SIGNIFICANCE_CAP

    return (numerator / denominator) * significance


def get_collaborative_scores(user_id, candidate_products, ratings):
    user_item = defaultdict(dict)

    for rating in ratings:
        user_item[int(rating["user_id"])][int(rating["product_id"])] = int(
            rating["rating"]
        )

    user_id = int(user_id)
    target_ratings = user_item.get(user_id, {})

    if not target_ratings:
        return {}

    user_means = {
        current_user_id: sum(user_ratings.values()) / len(user_ratings)
        for current_user_id, user_ratings in user_item.items()
        if user_ratings
    }

    target_mean = user_means[user_id]

    neighbors = []

    for other_user_id, other_ratings in user_item.items():
        if other_user_id == user_id:
            continue

        similarity = pearson_similarity(target_ratings, other_ratings)

        if similarity > 0:
            neighbors.append((other_user_id, similarity))

    scores = {}

    for product in candidate_products:
        product_id = int(product["id"])

        if product_id in target_ratings:
            continue

        numerator = 0.0
        denominator = 0.0
        voters = 0

        for neighbor_id, similarity in neighbors:
            neighbor_ratings = user_item[neighbor_id]

            if product_id not in neighbor_ratings:
                continue

            neighbor_mean = user_means[neighbor_id]

            numerator += similarity * (
                neighbor_ratings[product_id] - neighbor_mean
            )

            denominator += abs(similarity)
            voters += 1

        if denominator == 0 or voters < MIN_VOTERS:
            continue

        predicted_rating = target_mean + numerator / (denominator + SHRINKAGE)
        predicted_rating = max(1.0, min(5.0, predicted_rating))

        scores[product_id] = (predicted_rating - 1.0) / 4.0

    return scores
