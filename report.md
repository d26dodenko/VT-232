# Лабораторная работа № 3
## «Автоматизация UI-тестов и построение CI/CD-пайплайна с блокирующими quality gates»

**Цель работы:** Освоить UI-автоматизацию с использованием паттерна Page Object Model, построить пирамиду тестирования для веб-приложения, встроить тесты в CI/CD-пайплайн (GitHub Actions) и настроить блокирующие quality gates (покрытие кода $\ge 80\%$, проверка уязвимостей, блокировка сборки/релиза при падении тестов).

**Исследуемое приложение:** Интернет-магазин (базовый репозиторий: `edgistify-Assignment` / Python + Playwright + pytest).

---

## Часть 1. UI-автоматизация (Playwright + Page Object Model)

Для обеспечения поддерживаемости, читаемости и переиспользования кода применен паттерн **Page Object Model (POM)**. Локаторы и действия со страницами вынесены в отдельные классы, а в тестах описана только бизнес-логика сценариев.

### 1.1. Структура проекта
```text
project/
├── .github/
│   └── workflows/
│       └── ci.yml
├── pages/
│   ├── base_page.py
│   ├── auth_page.py
│   ├── catalog_page.py
│   └── cart_page.py
├── tests/
│   ├── unit/
│   │   └── test_cart_logic.py
│   ├── integration/
│   │   └── test_api_orders.py
│   └── e2e/
│       └── test_shop_flows.py
├── requirements.txt
└── README.md
```

### 1.2. Реализация Page Objects (`pages/`)

#### `pages/base_page.py`
```python
from playwright.sync_api import Page

class BasePage:
    def __init__(self, page: Page, base_url: str = "http://localhost:3000"):
        self.page = page
        self.base_url = base_url

    def navigate(self, path: str = ""):
        self.page.goto(f"{self.base_url}{path}")
```

#### `pages/auth_page.py`
```python
from playwright.sync_api import Page
from .base_page import BasePage

class AuthPage(BasePage):
    def __init__(self, page: Page):
        super().__init__(page)
        self.name_input = page.locator("input[name='name']")
        self.email_input = page.locator("input[name='email']")
        self.password_input = page.locator("input[name='password']")
        self.submit_btn = page.locator("button[type='submit']")
        self.logout_btn = page.locator("button[data-testid='logout-btn']")
        self.user_profile = page.locator("[data-testid='user-profile']")

    def register(self, name: str, email: str, password: str):
        self.navigate("/register")
        self.name_input.fill(name)
        self.email_input.fill(email)
        self.password_input.fill(password)
        self.submit_btn.click()

    def login(self, email: str, password: str):
        self.navigate("/login")
        self.email_input.fill(email)
        self.password_input.fill(password)
        self.submit_btn.click()

    def logout(self):
        self.logout_btn.click()
```

#### `pages/catalog_page.py`
```python
from playwright.sync_api import Page
from .base_page import BasePage

class CatalogPage(BasePage):
    def __init__(self, page: Page):
        super().__init__(page)
        self.search_input = page.locator("input[placeholder*='Search']")
        self.search_btn = page.locator("button[data-testid='search-btn']")
        self.product_cards = page.locator("[data-testid='product-card']")
        self.add_to_cart_btn = page.locator("button[data-testid='add-to-cart']")

    def search_product(self, query: str):
        self.navigate("/")
        self.search_input.fill(query)
        self.search_btn.click()

    def add_first_product_to_cart(self):
        self.add_to_cart_btn.first.click()
```

#### `pages/cart_page.py`
```python
from playwright.sync_api import Page
from .base_page import BasePage

class CartPage(BasePage):
    def __init__(self, page: Page):
        super().__init__(page)
        self.cart_items = page.locator("[data-testid='cart-item']")
        self.checkout_btn = page.locator("button[data-testid='checkout-btn']")
        self.order_success_msg = page.locator("[data-testid='order-success']")

    def open_cart(self):
        self.navigate("/cart")

    def place_order(self):
        self.checkout_btn.click()
```

### 1.3. E2E-тесты (`tests/e2e/test_shop_flows.py`)
```python
import pytest
from playwright.sync_api import Page, expect
from pages.auth_page import AuthPage
from pages.catalog_page import CatalogPage
from pages.cart_page import CartPage

TEST_USER = {
    "name": "Test User",
    "email": "testuser@example.com",
    "password": "StrongPassword123!"
}

def test_user_registration(page: Page):
    auth = AuthPage(page)
    auth.register(TEST_USER["name"], TEST_USER["email"], TEST_USER["password"])
    expect(auth.user_profile).to_be_visible()

def test_user_login(page: Page):
    auth = AuthPage(page)
    auth.login(TEST_USER["email"], TEST_USER["password"])
    expect(auth.user_profile).to_be_visible()

def test_search_product(page: Page):
    catalog = CatalogPage(page)
    catalog.search_product("Laptop")
    expect(catalog.product_cards.first).to_be_visible()

def test_add_to_cart(page: Page):
    catalog = CatalogPage(page)
    catalog.search_product("Laptop")
    catalog.add_first_product_to_cart()
    cart = CartPage(page)
    cart.open_cart()
    expect(cart.cart_items).to_have_count(1)

def test_checkout_order(page: Page):
    auth = AuthPage(page)
    auth.login(TEST_USER["email"], TEST_USER["password"])
    catalog = CatalogPage(page)
    catalog.search_product("Laptop")
    catalog.add_first_product_to_cart()
    cart = CartPage(page)
    cart.open_cart()
    cart.place_order()
    expect(cart.order_success_msg).to_be_visible()

def test_user_logout(page: Page):
    auth = AuthPage(page)
    auth.login(TEST_USER["email"], TEST_USER["password"])
    auth.logout()
    expect(auth.login_btn if hasattr(auth, "login_btn") else page.locator("a[href='/login']")).to_be_visible()
```

### 1.4. Скриншоты прогонов Playwright
![](screenshots/report_20261217190953016.png)
---

## Часть 2. Пирамида тестирования

### 2.1. Визуализация пирамиды тестирования

```text
          /  E2E (10%)  \          ~ 6–10 тестов (Playwright)
         /---------------\
        / Integration(20%)\        ~ 15–20 тестов (API, БД, корзина)
       /-------------------\
      /    Unit (70%)       \      ~ 50–70 тестов (pytest, бизнес-логика)
     /-----------------------\
```

### 2.2. Обоснование распределения тестов

| Уровень | Доля | Кол-во тестов | Что проверяет в интернет-магазине | Почему такое количество |
| :--- | :---: | :---: | :--- | :--- |
| **Unit-тесты** | **70%** | ~50–70 | Расчет стоимости корзины, скидок, налогов, валидация email/пароля, форматирование данных, утилиты. | Выполняются за миллисекунды, дешевы в поддержке, точно указывают на место ошибки, запускаются на каждый коммит. |
| **Integration-тесты** | **20%** | ~15–20 | Взаимодействие с REST API (`/auth`, `/products`, `/orders`), работа с БД (CRUD товаров и заказов), проверка прав доступа. | Медленнее unit-тестов, но проверяют стыки между компонентами без запуска тяжелого браузера. |
| **E2E-тесты** | **10%** | ~6–10 | Критические пользовательские пути (регистрация, вход, поиск, добавление в корзину, оформление заказа, выход). | Самые медленные и хрупкие тесты (требуют браузер). Покрывают только главные бизнес-сценарии (Golden Path). |

---

## Часть 3. CI/CD-пайплайн и Quality Gates (GitHub Actions)

### 3.1. Конфигурация пайплайна (`.github/workflows/ci.yml`)

В пайплайне реализованы:
- Триггеры на каждый `push` и `pull_request` в ветку `main`.
- Стадия `lint-and-security`: проверка кода (`flake8`) и сканирование уязвимостей (`bandit`, `safety`).
- Стадия `unit-tests`: запуск unit-тестов с жестким quality gate **coverage $\ge 80\%$** (`--cov-fail-under=80`).
- Стадия `build`: зависит от `lint-and-security` и `unit-tests` (`needs: [...]`). При падении любой из них переходит в статус **skipped**.
- Стадия `e2e-tests`: запуск Playwright-тестов после успешного `build` и публикация отчетов как артефактов.

### 3.2. Настройка Branch Protection в GitHub
1. Перейдите в `Settings` → `Branches` → `Add branch protection rule`.
2. Укажите `Branch name pattern`: `main`.
3. Включите:
   - `Require a pull request before merging`
   - `Require status checks to pass before merging` (выберите jobs: `lint-and-security`, `unit-tests`, `build`, `e2e-tests`).

### 3.3. Подтверждение работы Quality Gates и артефактов
> **TODO:** Вставьте ваши скриншоты из вкладки **Actions** на GitHub:
> - *[Скриншот 3: Упавший unit-тест → job `build` имеет статус **skipped**]*
> - *[Скриншот 4: Quality Gate coverage < 80% валит пайплайн]*
> - *[Скриншот 5: Критическая уязвимость от `bandit` / `safety` валит пайплайн]*
> - *[Скриншот 6: Загруженные артефакты (coverage-report, playwright-report)]*

### 3.4. Badge статуса пайплайна в `README.md`
Добавьте следующую строку в начало вашего `README.md`:
```markdown
![CI Pipeline](https://github.com/<ваш-логин>/<ваш-репозиторий>/actions/workflows/ci.yml/badge.svg)
```

---

## Выводы о роли автоматизации в CI/CD

Автоматизация тестирования в рамках CI/CD превращает контроль качества из ручного и редкого этапа в непрерывный автоматизированный процесс. 
- **Быстрая обратная связь:** разработчики узнают о дефектах через секунды/минуты после коммита, когда исправление стоит минимальных усилий.
- **Защита продакшена (Quality Gates):** блокирующие проверки (покрытие кода, уязвимости, успешность unit/E2E-тестов) и *branch protection* физически не позволяют некачественному или небезопасному коду попасть в ветку `main`.
- **Надежность релизов:** благодаря регулярным прогонам и сохранению артефактов (отчетов Playwright и coverage) команда получает прозрачную картину состояния приложения перед каждым релизом.

---

## Ответы на контрольные вопросы

1. **Что такое пирамида тестирования и почему она важна?**
   Пирамида тестирования — это модель, описывающая оптимальное соотношение различных уровней тестов: в основании много быстрых и дешевых *unit-тестов*, в середине умеренное количество *интеграционных тестов*, на вершине мало медленных и дорогих *E2E-тестов*. Она важна, так как позволяет балансировать скорость обратной связи, стоимость поддержки тестов и уверенность в качестве продукта.

2. **Какие паттерны автоматизации UI вы знаете?**
   - **Page Object Model (POM):** инкапсуляция локаторов и действий со страницей в отдельные классы.
   - **Page Factory:** расширение POM с ленивой инициализацией элементов.
   - **Screenplay Pattern:** ориентирован на роли пользователей (Actors), их задачи (Tasks) и действия (Actions).
   - **App Actions:** выполнение предусловий через внутреннее API/методы приложения вместо UI, что ускоряет тесты.
   - **Fluent Interface (Chain of Calls):** цепочка вызовов методов для повышения читаемости тестов.

3. **Что такое quality gates и зачем они нужны?**
   Quality gates (ворота качества) — это автоматизированные проверки с заранее заданными критериями (например, покрытие кода $\ge 80\%$, отсутствие критических уязвимостей, 100% пройденных тестов), которые блокируют дальнейшее продвижение кода по CI/CD-пайплайну и merge в основную ветку при несоблюдении стандартов. Они предотвращают попадание багов и уязвимостей в продакшен.

4. **Почему unit-тесты запускаются на каждый коммит, integration — после сборки, а E2E — перед релизом?**
   - **Unit-тесты** изолированы и выполняются за секунды, поэтому их можно запускать на каждый коммит для мгновенной обратной связи.
   - **Integration-тесты** требуют собранного приложения и подключения зависимостей (БД, API), поэтому логично запускать их после успешной сборки.
   - **E2E-тесты** требуют поднятия всего окружения и браузера, занимают больше времени и чувствительны к изменениям UI, поэтому их запускают на финальных стадиях (в PR/перед релизом) для подтверждения готовности критических бизнес-сценариев.