from playwright.sync_api import Page
from .base_page import BasePage


class AuthPage(BasePage):
    # Селекторы под React-приложение (адаптируй под реальные через F12)
    SELECTORS = {
        # Навигация
        "signup_link": "a[href='/signup'], button:has-text('Sign Up'), .signup-link",
        "login_link": "a[href='/login'], button:has-text('Login'), .login-link",
        "logout_link": "button:has-text('Logout'), .logout-btn, a:has-text('Logout')",

        # Форма регистрации
        "signup_name": "input[name='name'], input[placeholder*='Name'], #name",
        "signup_email": "input[name='email'], input[type='email'], #email",
        "signup_password": "input[name='password'], input[type='password'], #password",
        "signup_submit": "button[type='submit']:has-text('Sign Up'), button:has-text('Register')",

        # Форма входа
        "login_email": "input[name='email'], input[type='email'], #email",
        "login_password": "input[name='password'], input[type='password'], #password",
        "login_submit": "button[type='submit']:has-text('Login'), button:has-text('Sign In')",

        # Индикаторы успеха
        "user_greeting": ".user-greeting, .navbar .username, [data-testid='user-name']",
        "login_form": "form:has(input[type='email']), .login-form",
        "signup_form": "form:has(input[type='password']), .signup-form"
    }

    def __init__(self, page: Page, base_url: str):
        super().__init__(page, base_url)

    def open_signup(self):
        self.goto("/signup")

    def open_login(self):
        self.goto("/login")

    def register(self, name: str, email: str, password: str):
        self.open_signup()
        self.fill(self.SELECTORS["signup_name"], name)
        self.fill(self.SELECTORS["signup_email"], email)
        self.fill(self.SELECTORS["signup_password"], password)
        self.click(self.SELECTORS["signup_submit"])
        # Ждём редирект после регистрации
        self.page.wait_for_timeout(1000)

    def login(self, email: str, password: str):
        self.open_login()
        self.fill(self.SELECTORS["login_email"], email)
        self.fill(self.SELECTORS["login_password"], password)
        self.click(self.SELECTORS["login_submit"])
        self.page.wait_for_timeout(1000)

    def logout(self):
        self.click(self.SELECTORS["logout_link"])
        self.page.wait_for_timeout(500)