МИНИСТЕРСТВО НАУКИ И ВЫСШЕГО ОБРАЗОВАНИЯ
РОССИЙСКОЙ ФЕДЕРАЦИИ
ФЕДЕРАЛЬНОЕ ГОСУДАРСТВЕННОЕ БЮДЖЕТНОЕ
ОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ ВЫСШЕГО ОБРАЗОВАНИЯ
«БЕЛГОРОДСКИЙ ГОСУДАРСТВЕННЫЙ ТЕХНОЛОГИЧЕСКИЙ
УНИВЕРСИТЕТ им. В. Г. Шухова» (БГТУ им. В. Г. Шухова)
ИНСТИТУТ ИНФОРМАЦИОННЫХ ТЕХНОЛОГИЙ И
УПРАВЛЯЮЩИХ СИСТЕМ
Кафедра программного обеспечения вычислительной техники и автоматизированных систем
Лабораторная работа № 1
по дисциплине: «Тестирование программных систем»
по теме: «Составление тест-кейсов для готового кода. Качество ПО и место тестирования в жизненном цикле»
Выполнил: ст. группы ВТ-232 
Эльхефнави Шехабельдин Мохамед Мохамед Набих Мохамед
Проверил:
Доденко Олег Павлович



Белгород, 2026 г.
1. Цель работы
Сформировать системное представление о качестве ПО и роли тестирования в жизненном цикле; приобрести практические навыки проектирования тест-кейсов и написания автотестов на основе готового кода. 
Задачи:
•	Проанализировать готовый модуль и выделить бизнес-правила, входные и выходные данные, ограничения.
•	Составить набор тест-кейсов: позитивных, негативных, граничных, покрывающих эквивалентные классы.
•	Оформить тест-кейсы по стандартным атрибутам.
•	Реализовать автотесты на Python + pytest.
•	Запустить тесты и зафиксировать результаты.
•	Сделать вывод о связи тестирования, качества ПО и жизненного цикла.
2. Анализ исходного кода
2.1. Исходный модуль delivery.py
# delivery.py

def calculate_delivery_cost(order_amount: float, distance_km: float, is_premium: bool) -> float:
    """
    Расчёт стоимости доставки.

    Бизнес-правила:
    1. Если order_amount < 0 или distance_km < 0 — ValueError.
    2. Если order_amount >= 5000 — доставка бесплатна (0).
    3. Иначе:
       - distance_km <= 5: 200
       - 5 < distance_km <= 20: 500
       - distance_km > 20: 500 + (distance_km - 20) * 30
    4. Для is_premium=True применяется скидка 50% на стоимость доставки.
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
2.2. Бизнес-правила
№	Правило	Условие	Результат
1	Проверка корректности суммы заказа	order_amount < 0	Исключение ValueError
2	Проверка корректности расстояния	distance_km < 0	Исключение ValueError
3	Бесплатная доставка	order_amount >= 5000	Стоимость = 0.0
4	Короткая дистанция	distance_km <= 5	Стоимость = 200.0
5	Средняя дистанция	5 < distance_km <= 20	Стоимость = 500.0
6	Длинная дистанция	distance_km > 20	Стоимость = 500.0 + (distance_km − 20) × 30.0
7	Скидка для premium-пользователей	is_premium == True	Стоимость умножается на 0.5 (скидка 50%)
2.3. Входные и выходные параметры
Параметр	Тип	Назначение	Допустимые значения
order_amount	float	Сумма заказа	≥ 0
distance_km	float	Расстояние доставки, км	≥ 0
is_premium	bool	Признак premium-пользователя	True / False
cost (выход)	float	Итоговая стоимость доставки	≥ 0
2.4. Недопустимые и граничные значения
Параметр	Недопустимые значения	Граничные значения
order_amount	любое отрицательное число (< 0)	0, 4999.99, 5000
distance_km	любое отрицательное число (< 0)	0, 5, 20, 20.01
is_premium	не bool (например, строка)	True / False
3. Тест-кейсы
Составлено 12 тест-кейсов, покрывающих позитивные, негативные и граничные сценарии, а также проверку скидки для premium-пользователей и бесплатной доставки.
№	Название теста	Входные данные	Ожидаемый результат	Тип
1	test_paid_delivery_below_5000	4999.99, 10, False	500.0	Позитивный / граничный
2	test_long_distance	1000, 30, False	800.0	Позитивный
3	test_premium_discount	1000, 10, True	250.0	Позитивный (premium)
4	test_premium_long_distance	1000, 30, True	400.0	Позитивный (premium)
5	test_free_delivery_from_5000	5000, 10, False	0.0	Граничный (бесплатная доставка)
6	test_short_distance	1000, 5, False	200.0	Граничный
7	test_middle_distance	1000, 20, False	500.0	Граничный
8	test_zero_distance	1000, 0, False	200.0	Граничный
9	test_distance_just_above_20	1000, 20.01, False	500.3	Граничный
10	test_premium_free_delivery	5000, 10, True	0.0	Граничный (premium + бесплатная)
11	test_negative_order_amount	−1, 10, False	ValueError	Негативный
12	test_negative_distance	1000, −1, False	ValueError	Негативный
4. Реализация автотестов
4.1. Файл test_delivery.py
# test_delivery.py

import pytest
from delivery import calculate_delivery_cost


# ===== ПОЗИТИВНЫЕ =====

def test_paid_delivery_below_5000():
    assert calculate_delivery_cost(4999.99, 10, False) == 500.0


def test_long_distance():
    assert calculate_delivery_cost(1000, 30, False) == 800.0


def test_premium_discount():
    assert calculate_delivery_cost(1000, 10, True) == 250.0


def test_premium_long_distance():
    assert calculate_delivery_cost(1000, 30, True) == 400.0


# ===== ГРАНИЧНЫЕ =====

def test_free_delivery_from_5000():
    assert calculate_delivery_cost(5000, 10, False) == 0.0


def test_short_distance():
    assert calculate_delivery_cost(1000, 5, False) == 200.0


def test_middle_distance():
    assert calculate_delivery_cost(1000, 20, False) == 500.0


def test_zero_distance():
    assert calculate_delivery_cost(1000, 0, False) == 200.0


def test_distance_just_above_20():
    assert calculate_delivery_cost(1000, 20.01, False) == pytest.approx(500.3)


# ===== ПРОВЕРКА БЕСПЛАТНОЙ ДОСТАВКИ =====

def test_premium_free_delivery():
    assert calculate_delivery_cost(5000, 10, True) == 0.0


# ===== НЕГАТИВНЫЕ =====

def test_negative_order_amount():
    with pytest.raises(ValueError):
        calculate_delivery_cost(-1, 10, False)


def test_negative_distance():
    with pytest.raises(ValueError):
        calculate_delivery_cost(1000, -1, False)
5. Результаты запуска тестов
Запуск выполнялся командой:
python -m pytest test_delivery.py -v
Результат выполнения:
============================= test session starts =============================
platform win32 -- Python 3.15.3, pytest-9.2.0, pluggy-1.7.0 -- C:\Python315\python.exe
cachedir: .pytest_cache
rootdir: C:\Games\OneDrive\Desktop\lab1
collected 12 items

test_delivery.py::test_paid_delivery_below_5000 PASSED          [  8%]
test_delivery.py::test_long_distance PASSED                      [ 16%]
test_delivery.py::test_premium_discount PASSED                    [ 25%]
test_delivery.py::test_premium_long_distance PASSED              [ 33%]
test_delivery.py::test_free_delivery_from_5000 PASSED             [ 41%]
test_delivery.py::test_short_distance PASSED                     [ 50%]
test_delivery.py::test_middle_distance PASSED                    [ 58%]
test_delivery.py::test_zero_distance PASSED                      [ 66%]
test_delivery.py::test_distance_just_above_20 PASSED             [ 75%]
test_delivery.py::test_premium_free_delivery PASSED              [ 83%]
test_delivery.py::test_negative_order_amount PASSED              [ 91%]
test_delivery.py::test_negative_distance PASSED                 [100%]

============================== 12 passed in 0.08s ==============================
6. Вывод
В ходе лабораторной работы был проанализирован модуль delivery.py, выделены бизнес-правила, входные и выходные параметры, допустимые и граничные значения. Составлено 12 тест-кейсов: позитивные, негативные, граничные, проверяющие скидку для premium-пользователей и бесплатную доставку. 
Все автотесты успешно пройдены командой python -m pytest test_delivery.py -v (результат: 12 passed in 0.08s). 
Покрыты все ветви кода: проверка отрицательных значений (order_amount < 0, distance_km < 0), условие бесплатной доставки (order_amount >= 5000), три диапазона расстояния (<= 5, <= 20, > 20), применение скидки premium (cost *= 0.5). 
Остаются риски: не проверены очень большие значения, NaN/inf, некорректные типы (например, строка вместо числа), а также значения с плавающей точкой вблизи границ (4999.999). 
Тестирование важно для качества ПО, так как позволяет своевременно выявлять ошибки, обеспечивать соответствие бизнес-требованиям и снижать стоимость исправления дефектов на поздних этапах жизненного цикла. 
