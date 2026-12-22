# Лабораторная работа №1 <br> Составление тест-кейсов для готового кода. Качество ПО и место тестирования в жизненном цикле

**Выполнила:** [Эльсерафи Эйяд Амро]
**Группа:** [ВТ-232]

## Цель работы

Сформировать системное представление о качестве ПО и роли тестирования в жизненном цикле; приобрести практические навыки проектирования тест-кейсов и написания автотестов на основе готового кода.

## Задачи:

1. Проанализировать готовый модуль и выделить бизнес-правила, входные и выходные данные, ограничения.
2. Составить набор тест-кейсов: позитивных, негативных, граничных, покрывающих эквивалентные классы.
3. Оформить тест-кейсы по стандартным атрибутам.
4. Реализовать автотесты на Python + pytest.
5. Запустить тесты и зафиксировать результаты.
6. Сделать вывод о связи тестирования, качества ПО и жизненного цикла.

## Задание 1. Анализ исходного кода и бизнес-правила

Модуль `delivery.py` содержит функцию `calculate_delivery_cost(order_amount, distance_km, is_premium)`.

### Бизнес-правила

| № | Правило |
|---|---------|
| R1 | Если `order_amount < 0` — выбрасывается `ValueError` |
| R2 | Если `distance_km < 0` — выбрасывается `ValueError` |
| R3 | Если `order_amount >= 5000` — доставка бесплатна (0) |
| R4 | Иначе при `distance_km <= 5` — стоимость 200 |
| R5 | При `5 < distance_km <= 20` — стоимость 500 |
| R6 | При `distance_km > 20` — стоимость 500 + (distance_km - 20) * 30 |
| R7 | Если `is_premium = True` — скидка 50% на стоимость доставки |

### Входные и выходные данные

- **Входные параметры:**
  - `order_amount: float` — сумма заказа (≥ 0)
  - `distance_km: float` — расстояние доставки в км (≥ 0)
  - `is_premium: bool` — признак premium-пользователя
- **Выходной параметр:** `float` — стоимость доставки
- **Допустимые значения:** `order_amount >= 0`, `distance_km >= 0`
- **Недопустимые значения:** отрицательные `order_amount` и `distance_km`
- **Граничные значения:** `0`, `5`, `20`, `5000` (и значения чуть ниже/выше них)

## Задание 2. Тест-кейсы

| № | Название | Тип | Входные данные (amount, dist, premium) | Ожидаемый результат | Правило |
|---|----------|-----|----------------------------------------|---------------------|---------|
| 1 | Бесплатная доставка ровно от 5000 | Позитивный / граничный | (5000, 10, False) | 0.0 | R3 |
| 2 | Бесплатная доставка перекрывает длинное расстояние | Граничный | (5000, 100, False) | 0.0 | R3 поверх R6 |
| 3 | Чуть ниже порога бесплатной доставки | Граничный | (4999.99, 10, False) | 500.0 | R5 |
| 4 | Нулевое расстояние | Граничный | (1000, 0, False) | 200.0 | R4 |
| 5 | Короткое расстояние ровно 5 км | Граничный | (1000, 5, False) | 200.0 | R4 |
| 6 | Короткое расстояние чуть меньше 5 км | Граничный | (1000, 4.99, False) | 200.0 | R4 |
| 7 | Среднее расстояние ровно 20 км | Граничный | (1000, 20, False) | 500.0 | R5 |
| 8 | Длинное расстояние 30 км | Позитивный | (1000, 30, False) | 800.0 | R6 |
| 9 | Длинное расстояние чуть больше 20 км | Граничный | (1000, 20.01, False) | 500.3 | R6 |
| 10 | Скидка premium на среднее расстояние | Позитивный | (1000, 10, True) | 250.0 | R7 |
| 11 | Premium + бесплатная доставка | Граничный | (5000, 10, True) | 0.0 | R3 + R7 |
| 12 | Отрицательная сумма заказа | Негативный | (-1, 10, False) | ValueError | R1 |
| 13 | Отрицательное расстояние | Негативный | (1000, -1, False) | ValueError | R2 |
| 14 | Нулевая сумма и нулевое расстояние | Граничный | (0, 0, False) | 200.0 | R4 |

## Задание 3. Реализация автотестов (pytest)

Код `test_delivery.py`:

```python
import pytest
from delivery import calculate_delivery_cost


def test_free_delivery_exactly_5000():
    assert calculate_delivery_cost(5000, 10, False) == 0.0


def test_free_delivery_overrides_long_distance():
    assert calculate_delivery_cost(5000, 100, False) == 0.0


def test_just_below_free_threshold():
    assert calculate_delivery_cost(4999.99, 10, False) == 500.0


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


def test_premium_discount_middle():
    assert calculate_delivery_cost(1000, 10, True) == 250.0


def test_premium_free_delivery_stays_zero():
    assert calculate_delivery_cost(5000, 10, True) == 0.0


def test_negative_order_amount():
    with pytest.raises(ValueError):
        calculate_delivery_cost(-1, 10, False)


def test_negative_distance():
    with pytest.raises(ValueError):
        calculate_delivery_cost(1000, -1, False)


def test_zero_amount_zero_distance():
    assert calculate_delivery_cost(0, 0, False) == 200.0
