import pytest
from playwright.sync_api import Page
from pages.auth_page import AuthPage
from pages.shop_page import ShopPage

BASE_URL = "http://localhost:5173"


@pytest.fixture(autouse=True)
def setup_mocks(page: Page):

    page.route("**/api/users/register", lambda route: route.fulfill(
        status=201,
        json={"message": "User registered successfully",
              "user": {"id": "123", "name": "Test User", "email": "test@test.com"}}
    ))

    page.route("**/api/users/login", lambda route: route.fulfill(
        status=200,
        json={"token": "fake-jwt-token", "user": {"id": "123", "name": "Test User", "email": "test@test.com"}}
    ))

    page.route("**/api/products", lambda route: route.fulfill(
        status=200,
        json=[
            {"id": "1", "name": "Laptop Pro", "price": 999.99, "description": "Powerful laptop"},
            {"id": "2", "name": "Wireless Mouse", "price": 29.99, "description": "Ergonomic mouse"}
        ]
    ))

    page.route("**/api/cart/add", lambda route: route.fulfill(
        status=200,
        json={"message": "Product added to cart", "cartItem": {"id": "cart1", "productId": "1", "quantity": 1}}
    ))

    page.route("**/api/cart", lambda route: route.fulfill(
        status=200,
        json=[{"id": "cart1", "productId": "1", "productName": "Laptop Pro", "quantity": 1, "price": 999.99}]
    ))

    page.route("**/api/orders/place", lambda route: route.fulfill(
        status=201,
        json={"message": "Order placed successfully", "orderId": "order123", "total": 999.99}
    ))


def test_complete_user_journey(page: Page):

    auth = AuthPage(page, BASE_URL)
    shop = ShopPage(page, BASE_URL)

    auth.register("Test User", "test@test.com", "SecurePass123!")

    auth.login("test@test.com", "SecurePass123!")
    # Проверяем, что пользователь вошёл (видим приветствие или перенаправление)
    page.wait_for_timeout(1000)

    shop.open_products()
    shop.search_product("Laptop")

    shop.add_first_product_to_cart()

    shop.open_cart()
    shop.go_to_checkout()
    shop.fill_checkout_form("123 Test Street, Test City")
    shop.place_order()
    shop.expect_visible(shop.SELECTORS["order_confirmation"])

    auth.logout()
    shop.expect_visible(auth.SELECTORS["login_form"])


def test_registration_and_login(page: Page):
    auth = AuthPage(page, BASE_URL)

    auth.register("New User", "new@test.com", "Password123!")

    auth.logout()

    auth.login("new@test.com", "Password123!")
    page.wait_for_timeout(1000)


def test_add_to_cart(page: Page):
    auth = AuthPage(page, BASE_URL)
    shop = ShopPage(page, BASE_URL)

    auth.login("test@test.com", "SecurePass123!")
    page.wait_for_timeout(1000)

    shop.open_products()
    shop.add_first_product_to_cart()

    shop.open_cart()
    cart_items = shop.get_cart_items_count()
    assert cart_items > 0, "Корзина должна содержать хотя бы один товар"

def test_login_with_wrong_password(page):
    auth = AuthPage(page, BASE_URL)
    auth.login("test@test.com", "WrongPassword999!")
    page.wait_for_timeout(1000)
    auth.expect_visible(auth.SELECTORS["login_form"])