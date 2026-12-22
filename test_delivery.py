# test_delivery.py
import pytest
from delivery import calculate_delivery_cost


# --- Positive / boundary: free delivery ---
def test_free_delivery_exactly_5000():
    assert calculate_delivery_cost(5000, 10, False) == 0.0


def test_free_delivery_overrides_long_distance():
    assert calculate_delivery_cost(5000, 100, False) == 0.0


def test_just_below_free_threshold():
    assert calculate_delivery_cost(4999.99, 10, False) == 500.0


# --- Distance tiers ---
def test_zero_distance():
    assert calculate_delivery_cost(1000, 0, False) == 200.0


def test_short_distance_exactly_5():
    assert calculate_delivery_cost(1000, 5, False) == 200.0


def test_short_distance_just_under_5():
    assert calculate_delivery_cost(1000, 4.99, False) == 200.0


def test_middle_distance_exactly_20():
    assert calculate_delivery_cost(1000, 20, False) == 500.0


def test_long_distance_30():
    assert calculate_delivery_cost(1000, 30, False) == 800.0


def test_long_distance_just_over_20():
    assert calculate_delivery_cost(1000, 20.01, False) == pytest.approx(500.3)


# --- Premium ---
def test_premium_discount_middle():
    assert calculate_delivery_cost(1000, 10, True) == 250.0


def test_premium_free_delivery_stays_zero():
    assert calculate_delivery_cost(5000, 10, True) == 0.0


# --- Negative / invalid ---
def test_negative_order_amount():
    with pytest.raises(ValueError):
        calculate_delivery_cost(-1, 10, False)


def test_negative_distance():
    with pytest.raises(ValueError):
        calculate_delivery_cost(1000, -1, False)


def test_zero_amount_zero_distance():
    assert calculate_delivery_cost(0, 0, False) == 200.0
