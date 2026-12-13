
def calculate_delivery_cost(order_amount: float, distance_km: float, is_premium: bool) -> float:
    """
    Расчет стоимости доставки.

    Бизнес-правила:
    1. Если order_amount < 0 или distance_km < 0 — ValueError.
    2. Если order_amount >= 5000 — доставка бесплатная.
    3. Если distance_km <= 5 — стоимость 200.
    4. Если distance_km <= 20 — стоимость 500.
    5. Если distance_km > 20 — 500 + 30 за каждый км сверх 20.
    6. Для премиум-пользователей скидка 50%.
    """

    if order_amount < 0:
        raise ValueError("order_amount must be >= 0")

    if distance_km < 0:
        raise ValueError("distance_km must be >= 0")

    if order_amount >= 5000:
        cost = 0.0

    elif distance_km <= 5:
        cost = 200.0

    elif distance_km <= 20:
        cost = 500.0

    else:
        cost = 500.0 + (distance_km - 20) * 30.0

    if is_premium:
        cost *= 0.5

    return cost
