def test_cart_total_calculation():
    cart = [{"price": 100, "qty": 2}, {"price": 50, "qty": 3}]
    total = sum(item["price"] * item["qty"] for item in cart)
    assert total == 350

def test_empty_cart():
    cart = []
    assert sum(item["price"] * item["qty"] for item in cart) == 0

def test_discount_application():
    price = 1000
    discount = 0.15
    final = price * (1 - discount)
    assert final == 850.0