
import pytest
from delivery import calculate_delivery_cost


# Позитивные тесты

def test1_free_delivery():
    assert calculate_delivery_cost(5000, 10, False) == 0.0


def test2_paid_delivery():
    assert calculate_delivery_cost(4999, 10, False) == 500.0


def test3_short_distance():
    assert calculate_delivery_cost(1000, 5, False) == 200.0


def test4_middle_distance():
    assert calculate_delivery_cost(1000, 20, False) == 500.0


def test5_long_distance():
    assert calculate_delivery_cost(1000, 30, False) == 800.0


# Проверка премиум-скидки

def test6_premium_discount():
    assert calculate_delivery_cost(1000, 10, True) == 250.0


def test7_premium_short_distance():
    assert calculate_delivery_cost(1000, 5, True) == 100.0


def test8_premium_free_delivery():
    assert calculate_delivery_cost(5000, 10, True) == 0.0


# Граничные тесты

def test9_order_amount_5000():
    assert calculate_delivery_cost(5000, 5, False) == 0.0


def test10_order_amount_4999():
    assert calculate_delivery_cost(4999, 5, False) == 200.0


def test11_distance_zero():
    assert calculate_delivery_cost(1000, 0, False) == 200.0


def test12_distance_just_over_5():
    assert calculate_delivery_cost(1000, 5.1, False) == 500.0


def test13_distance_just_over_20():
    assert calculate_delivery_cost(1000, 20.1, False) == pytest.approx(503.0)


# Негативные тесты

def test14_negative_order_amount():
    with pytest.raises(ValueError, match="order_amount must be >= 0"):
        calculate_delivery_cost(-1, 10, False)


def test15_negative_distance():
    with pytest.raises(ValueError, match="distance_km must be >= 0"):
        calculate_delivery_cost(1000, -1, False)


# Дополнительные проверки

def test16_zero_order_amount():
    assert calculate_delivery_cost(0, 10, False) == 500.0


def test17_zero_distance_premium():
    assert calculate_delivery_cost(1000, 0, True) == 100.0


def test18_long_distance_premium():
    assert calculate_delivery_cost(1000, 30, True) == 400.0


def test19_free_delivery_long_distance():
    assert calculate_delivery_cost(5000, 100, False) == 0.0


def test20_premium_long_distance():
    assert calculate_delivery_cost(1000, 40, True) == 550.0
