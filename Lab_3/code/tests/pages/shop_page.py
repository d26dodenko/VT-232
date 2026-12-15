from playwright.sync_api import Page
from .base_page import BasePage


class ShopPage(BasePage):
    SELECTORS = {
        # Навигация
        "products_link": "a[href='/products'], a:has-text('Products'), .nav-products",
        "cart_link": "a[href='/cart'], a:has-text('Cart'), .cart-icon, .nav-cart",

        # Поиск
        "search_input": "input[placeholder*='Search'], input[name='search'], #search",
        "search_button": "button:has-text('Search'), .search-btn",

        # Товары
        "product_card": ".product-card, [data-testid='product-card']",
        "product_name": ".product-name, h3, h4",
        "add_to_cart_btn": "button:has-text('Add to Cart'), .add-to-cart-btn",

        # Корзина
        "cart_item": ".cart-item, [data-testid='cart-item']",
        "cart_total": ".cart-total, .total-price, [data-testid='cart-total']",
        "checkout_btn": "button:has-text('Checkout'), .checkout-btn",

        # Оформление заказа
        "checkout_form": "form, .checkout-form",
        "address_input": "input[name='address'], input[placeholder*='Address'], #address",
        "place_order_btn": "button:has-text('Place Order'), button:has-text('Submit Order')",
        "order_confirmation": ".order-confirmation, [data-testid='order-success'], .success-message",

        # Пустая корзина
        "empty_cart": ".empty-cart, :has-text('Your cart is empty')"
    }

    def __init__(self, page: Page, base_url: str):
        super().__init__(page, base_url)

    def open_products(self):
        self.goto("/products")

    def open_cart(self):
        self.goto("/cart")

    def search_product(self, query: str):
        self.fill(self.SELECTORS["search_input"], query)
        self.click(self.SELECTORS["search_button"])
        self.page.wait_for_timeout(1000)

    def add_first_product_to_cart(self):
        # Кликаем по первой кнопке "Add to Cart"
        self.page.locator(self.SELECTORS["add_to_cart_btn"]).first.click()
        self.page.wait_for_timeout(500)

    def go_to_checkout(self):
        self.click(self.SELECTORS["checkout_btn"])

    def fill_checkout_form(self, address: str):
        self.fill(self.SELECTORS["address_input"], address)

    def place_order(self):
        self.click(self.SELECTORS["place_order_btn"])
        self.page.wait_for_timeout(1500)

    def get_cart_items_count(self) -> int:
        return self.page.locator(self.SELECTORS["cart_item"]).count()