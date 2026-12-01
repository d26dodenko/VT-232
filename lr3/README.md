<div align="center">

МИНИСТЕРСТВО НАУКИ И ВЫСШЕГО ОБРАЗОВАНИЯ<br>
РОССИЙСКОЙ ФЕДЕРАЦИИ

<br>

ФЕДЕРАЛЬНОЕ ГОСУДАРСТВЕННОЕ БЮДЖЕТНОЕ ОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ ВЫСШЕГО ОБРАЗОВАНИЯ

<br>

«БЕЛГОРОДСКИЙ ГОСУДАРСТВЕННЫЙ ТЕХНОЛОГИЧЕСКИЙ УНИВЕРСИТЕТ им. В. Г. Шухова»<br>
(БГТУ им. В. Г. Шухова)

<br><br>

ИНСТИТУТ ИНФОРМАЦИОННЫХ ТЕХНОЛОГИЙ И УПРАВЛЯЮЩИХ СИСТЕМ

<br>

Кафедра программного обеспечения вычислительной<br>
техники и автоматизированных систем

<br><br><br><br>

**Лабораторная работа № 3**<br>
по дисциплине: «Тестирование программных систем»<br>
по теме: «Автоматизация UI-тестов и построение CI/CD-пайплайна с блокирующими quality gates»

<br><br><br><br>

</div>

<div align="right">

Выполнилa: ст. группы ВТ-232<br>
Мирошник Елена Владимировна

<br>

Проверил:<br>
Доденко Олег Павлович

</div>

<br><br><br>

<div align="center">

Белгород, 2026 г.

</div>


---

# Лабораторная работа № 3 <br> Автоматизация UI-тестов и построение CI/CD-пайплайна с блокирующими quality gates

[![CI Lab 3](https://github.com/d26dodenko/VT-232/actions/workflows/ci.yml/badge.svg?branch=Miroshnik_EV_VT-232)](https://github.com/d26dodenko/VT-232/actions/workflows/ci.yml?query=branch%3AMiroshnik_EV_VT-232)

## Цель работы

Освоить автоматизацию пользовательских сценариев веб-приложения, паттерны проектирования тестов, построение пирамиды тестирования и настройку CI/CD с блокирующими проверками качества, при которых падение тестов останавливает сборку и релиз.

## 1. Тестируемое приложение

В качестве объекта тестирования выбран интернет-магазин [Edgistify Assignment](https://github.com/Sajid788/edgistify-Assignment). Клиентская часть реализована на React, TypeScript и Vite, серверная — на Node.js и Express с использованием MongoDB.

Исходный код магазина не изменялся. Тесты, конфигурация запуска и тестовые данные вынесены в отдельные файлы. Для тестирования используется локальный экземпляр приложения: frontend — порт 5173, backend — порт 5000, MongoDB — порт 27017. Playwright перенаправляет запросы с фиксированного адреса API на локальный backend, передавая исходные методы, тела запросов и авторизацию; ответы бизнес-логики не подменяются моками. Для изоляции Integration и E2E используются разные тестовые базы MongoDB. Тестовая запись товара содержит `size` и `sizes`, так как модель backend и каталог frontend используют разные имена полей размера; это ограничение тестовой фикстуры, а не исправление приложения.

Инструменты: Playwright 1.51.1 (Chromium), встроенный `node:test`, c8 10.1.3, ESLint, npm audit, GitHub Actions. В CI применяется Node.js 22 и образ `ubuntu-24.04`: фиксация ОС устранила несовместимость Playwright 1.51.1 с Ubuntu 26.04.

## 2. UI-автоматизация

### 2.1. Структура проекта

```text
VT-232/
├── .github/workflows/ci.yml
└── lr3/
    ├── README.md
    ├── screenshots/
    └── Laba3_implementation/
        ├── backend/
        ├── frontend/
        ├── package.json
        ├── playwright.config.cjs
        └── lab/
            ├── unit/
            ├── integration/api.spec.cjs
            ├── e2e/store.spec.cjs
            ├── support/pages.cjs
            ├── support/data.cjs
            ├── scripts/
            └── fixtures/
```

### 2.2. Page Object Model

Для автоматизации интерфейса реализован паттерн Page Object Model (POM). Каждый объект страницы инкапсулирует локаторы и действия пользователя; тесты описывают последовательность бизнес-операций. Для каждого теста создаётся отдельный browser context, тестовые пользователи имеют уникальные email. В сценариях, которым необходима учётная запись, она создаётся через локальный API как предусловие.

| Класс | Назначение |
|:---|:---|
| `SignupPage` | Регистрация пользователя и проверка перехода к авторизации |
| `LoginPage` | Авторизация, проверка HTTP-ответа и JWT |
| `ProductsPage` | Открытие каталога, поиск товара, выбор размера и добавление товара |
| `CartPage` | Проверка товара и количества, переход к оформлению |
| `CheckoutPage` | Заполнение адреса, создание заказа, проверка подтверждения |
| `NavbarPage` | Выход из системы, проверка удаления токена и ссылки Login |

Полный код: [Page Object](Laba3_implementation/lab/support/pages.cjs), [E2E-тесты](Laba3_implementation/lab/e2e/store.spec.cjs), [тестовые данные](Laba3_implementation/lab/support/data.cjs), [конфигурация Playwright](Laba3_implementation/playwright.config.cjs).

Пример объекта страницы (финальная реализация выхода из системы):

```javascript
class NavbarPage {
  constructor(page) {
    this.page = page;
  }

  async logout() {
    await this.page.getByRole('button', {
      name: 'Logout', exact: true
    }).click();
    await expect(this.page).toHaveURL(/\/login$/);
    await expect.poll(() =>
      this.page.evaluate(() => localStorage.getItem('token'))
    ).toBeNull();
    await expect(
      this.page.getByRole('navigation').getByRole('link', {
        name: 'Login', exact: true
      })
    ).toBeVisible();
  }
}
```

Уточнение области поиска локатора `navigation` устраняет неоднозначность двух ссылок Login в Navbar и Footer. Изменение внесено только в тестовый код.

### 2.3. Код E2E-тестов

```javascript
const {test,expect}=require('@playwright/test');
const {PRODUCT,user}=require('../support/data.cjs');
const {redirectAPI,SignupPage,LoginPage,ProductsPage,CartPage,CheckoutPage,NavbarPage,createUser}=require('../support/pages.cjs');
test.beforeEach(async({page})=>{await redirectAPI(page);});
test.afterEach(async({page},info)=>{if(!page.isClosed()) await info.attach('browser-screenshot',{body:await page.screenshot({fullPage:true}),contentType:'image/png'});});
test('E2E-01 registration',async({page})=>{await new SignupPage(page).register(user());});
test('E2E-02 login',async({page,request})=>{const u=await createUser(request);await new LoginPage(page).login(u);});
test('E2E-03 search by title and no results',async({page})=>{const products=new ProductsPage(page);await products.open();await products.search(PRODUCT);await expect(page.getByRole('heading',{name:PRODUCT,exact:true})).toBeVisible();await products.search('not-existing-product-123');await expect(page.getByRole('heading',{name:PRODUCT,exact:true})).toHaveCount(0);});
test('E2E-04 add to cart',async({page,request})=>{const u=await createUser(request);await new LoginPage(page).login(u);const products=new ProductsPage(page);await products.open();await products.add();await new CartPage(page).open();});
test('E2E-05 place order',async({page,request})=>{const u=await createUser(request);await new LoginPage(page).login(u);const products=new ProductsPage(page);await products.open();await products.add();const cart=new CartPage(page);await cart.open();await cart.checkout();await new CheckoutPage(page).submit(u);});
test('E2E-06 logout',async({page,request})=>{const u=await createUser(request);await new LoginPage(page).login(u);await page.goto('/products');await new NavbarPage(page).logout();});
```

### 2.4. Сценарии и фактические результаты

Результаты завершённого обычного прогона получены из JUnit-отчёта Playwright (артефакт `e2e-report`) после исправления локатора Logout.

| ID | Сценарий | Ожидаемый результат | Статус | Время, с |
|:---|:---|:---|:---:|---:|
| E2E-01 | Регистрация | HTTP 200, переход на `/login` | PASS | 3,597 |
| E2E-02 | Авторизация | HTTP 200, переход на главную, JWT сохранён | PASS | 3,341 |
| E2E-03 | Поиск товара | Найденный товар отображается; при отсутствии совпадений товар скрыт | FAIL | 10,394 |
| E2E-04 | Добавление в корзину | HTTP 201, товар и количество 1 отображаются | PASS | 3,809 |
| E2E-05 | Оформление заказа | HTTP 201, подтверждение заказа `/placed` | PASS | 3,939 |
| E2E-06 | Выход | Переход на `/login`, JWT удалён, ссылка Login доступна | PASS | 3,523 |

**Итого: 5 успешных, 1 упавший, 0 пропущенных.** Время всего запуска по JUnit — 29,743 с. Скриншоты ниже получены непосредственно из артефакта `e2e-report` этого прогона.

#### E2E-01. Регистрация — PASS

![Регистрация: переход на страницу входа](screenshots/e2e-01.png)

#### E2E-02. Авторизация — PASS

![Авторизация: главная страница после входа](screenshots/e2e-02.png)

#### E2E-03. Поиск товара — FAIL

![Каталог: отсутствует элемент поиска](screenshots/e2e-03.png)

В отчёте Playwright зафиксировано:

```text
Error: Catalog must have a search control
Timed out 10000ms waiting for expect(locator).toBeVisible()
Expected: visible
Received: <element(s) not found>
```

Тест выявил отсутствие ожидаемого элемента поиска в каталоге. Это несоответствие пользовательскому сценарию из задания; оно оставлено в качестве результата тестирования, а не исправлено изменением магазина.

#### E2E-04. Добавление товара в корзину — PASS

![Товар в корзине](screenshots/e2e-04.png)

#### E2E-05. Оформление заказа — PASS

![Подтверждение заказа](screenshots/e2e-05.png)

#### E2E-06. Выход из системы — PASS

![Страница входа после выхода](screenshots/e2e-06.png)

## 3. Пирамида тестирования

```text
                  /\
                 /  \
                /  6 \          E2E
               /______\
              /   6    \        Integration
             /__________\
            /     13     \      Unit
           /______________\
```

| Уровень | Количество | Доля | Что проверяется |
|:---|---:|---:|:---|
| Unit | 13 | 52% | JWT middleware, контроллер товаров, специальный тест для демонстрации gate |
| Integration | 6 | 24% | HTTP API, авторизация, каталог, операции с MongoDB |
| E2E | 6 | 24% | Обязательные пользовательские сценарии |
| **Всего** | **25** | **100%** | |

Unit-тесты образуют основание пирамиды: они быстро проверяют отдельные функции и ветви логики без запуска HTTP-сервера и браузера. Integration-тесты проверяют совместную работу маршрутов, контроллеров, JWT и базы данных, поэтому требуют больше ресурсов. E2E проверяют взаимодействие пользователя со всем приложением и наиболее затратны в сопровождении. В данном учебном наборе количество E2E равно количеству integration из-за шести обязательных сценариев. При дальнейшем развитии проекта следует преимущественно увеличивать число unit-тестов; пример целевого распределения — 70/20/10.

### 3.1. Unit-тестирование

В файлах [auth.test.cjs](Laba3_implementation/lab/unit/auth.test.cjs) и [products.test.cjs](Laba3_implementation/lab/unit/products.test.cjs) реализовано 12 предметных unit-тестов и один специальный тест демонстрации блокировки. Используются `node:test`, `assert` и подмена методов модели через `t.mock.method`. Проверяется существующий production-код.

Результат обычного прогона: **13 из 13 тестов успешны**, ошибок нет. Источник: лог unit-тестов в GitHub Actions (артефакт `unit-and-coverage`).

| Модуль | Строки | Инструкции | Ветви | Функции |
|:---|---:|---:|---:|---:|
| `ProductController.js` | 24/24 | 24/24 | 6/6 | 2/2 |
| `authentication.js` | 19/19 | 19/19 | 7/7 | 1/1 |
| **Всего** | **43/43** | **43/43** | **13/13** | **3/3** |

Все четыре метрики покрытия равны 100% при обязательном пороге 80%. Покрытие измерено **только для двух выбранных модулей backend**, а не для всего магазина. Источник: отчёт покрытия в артефакте `unit-and-coverage`.

### 3.2. Integration-тестирование

Реализация: [api.spec.cjs](Laba3_implementation/lab/integration/api.spec.cjs). Тесты обращаются к реальному Express API с отдельной базой MongoDB и проверяют HTTP-статусы, содержимое ответов, авторизацию и сохранение данных.

| Сценарий | Результат |
|:---|:---:|
| Регистрация и JWT-авторизация | PASS |
| Отклонение повторной регистрации | PASS |
| Отклонение неверного пароля | PASS |
| Получение каталога и отдельного товара | PASS |
| Защита корзины авторизацией | PASS |
| Сохранение корзины и заказа в MongoDB | PASS |

**Итого: 6 из 6 успешных тестов.** Источник: JUnit-отчёт в артефакте `integration-report`.

## 4. CI/CD и quality gates

Конфигурация GitHub Actions: [ci.yml](../.github/workflows/ci.yml). Репозиторий: `d26dodenko/VT-232`, ветка `Miroshnik_EV_VT-232`. [История запусков CI](https://github.com/d26dodenko/VT-232/actions/workflows/ci.yml?query=branch%3AMiroshnik_EV_VT-232).

### 4.1. Структура пайплайна

```mermaid
flowchart TD
  A[Push / Pull Request] --> U[Unit + Coverage]
  A --> L[Lint]
  A --> S[Security]
  U --> I[Integration]
  I --> E[E2E]
  U --> B[Build]
  L --> B
  S --> B
  I --> B
  E --> B
  B --> R[Release candidate]
```

Unit, lint и security запускаются параллельно при push в ветку лабораторной и при pull request с участием этой ветки, направленном в `main` или в саму ветку лабораторной. Integration зависит от unit; E2E — от integration. Lint и security выполняются независимо от диагностической цепочки тестов, чтобы выявить максимум дефектов в изолированном окружении. При этом build зависит от всех пяти проверок, а release — от build. Никакая сборка или публикация кандидата релиза не выполняется при нарушении любого gate. Release предусмотрен для push в ветку лабораторной; внешнее развёртывание не настроено.

Ключевые параметры конфигурации:

```yaml
on:
  push:
    branches: [Miroshnik_EV_VT-232]
  pull_request:
    branches: [main, Miroshnik_EV_VT-232]

defaults:
  run:
    shell: bash
    working-directory: lr3/Laba3_implementation
```

Фрагмент зависимостей jobs (остальные параметры опущены):

```yaml
integration:
  needs: [unit]
e2e:
  needs: integration
build:
  needs: [lint, unit, security, integration, e2e]
release:
  needs: build
```

### 4.2. Механизмы блокировки

| Gate | Условие успеха | Механизм |
|:---|:---|:---|
| Unit | Все тесты успешны | Ненулевой код `node --test` блокирует зависимые jobs |
| Coverage | Каждая из четырёх метрик ≥ 80% | c8: `--check-coverage --lines=80 --branches=80 --functions=80 --statements=80` |
| Lint | Нет ошибок ESLint | Ненулевой код `npm run lint` блокирует build |
| Security | Нет critical уязвимостей зависимостей | npm audit и проверка `metadata.vulnerabilities.critical`; ненулевой код при обнаружении или ошибке аудита |
| Integration / E2E | Все сценарии успешны | Ненулевой код Playwright и зависимости `needs` |

Вместо указанных в задании Python-инструментов Bandit/Safety используется npm audit, соответствующий стеку Node.js. Он проверяет уязвимости зависимостей, но не заменяет статический анализ исходного кода на все виды уязвимостей.

### 4.3. Фактический результат обычного прогона

| Job | Результат | Причина / показатель |
|:---|:---:|:---|
| Unit | PASS | 13/13, coverage 100% по выбранным модулям |
| Integration | PASS | 6/6 |
| E2E | FAIL | 5/6; отсутствует поиск товара |
| Lint | FAIL | 9 ошибок исходного frontend |
| Security | FAIL | 5 критических записей в аудитах зависимостей |
| Build | SKIPPED | Не выполнены обязательные проверки |
| Release | SKIPPED | Build не выполнен |

Итого: **24 из 25 автоматизированных тестов (96%) успешны**. Lint и security — отдельные проверки, не входящие в число 25 тестов. Красный статус всего CI соответствует обнаруженным проблемам и работе блокирующих gates.

Ниже — скриншот повторного обычного запуска после демонстраций: unit уже прошёл, integration выполняется. Это снимок процесса, а не завершённого результата. Итоговые числа в таблице получены из ранее завершённого обычного прогона.

![Обычный запуск CI](screenshots/normal-running.png)

### 4.4. Публикация отчётов

| Артефакт | Содержимое | Наличие |
|:---|:---|:---:|
| `unit-and-coverage` | Unit-лог, HTML coverage, LCOV, JSON summary | Получен |
| `lint-report` | Лог ESLint | Получен |
| `security-report` | JSON отчёты npm audit | Получен |
| `integration-report` | HTML Playwright, JUnit XML, backend log | Получен |
| `e2e-report` | HTML Playwright, JUnit XML, скриншоты, trace, логи серверов | Получен |
| `frontend-build` / `release-candidate` | Собранный frontend | Не сформированы: gates не пройдены |

Для отчётов используется `if: always()`, поэтому артефакты доступны даже после падения проверок. Ниже приведён скриншот артефактов одного из ранних запусков; после успешного старта Integration и Chromium также получены оба отчёта Playwright, на основе которых составлены разделы 2 и 3.

![Публикация артефактов GitHub Actions](screenshots/artifacts-initial.png)

## 5. Экспериментальная проверка блокирующих quality gates

### 5.1. Падение unit-теста → build skipped

Для демонстрации отправлен пустой коммит с маркером `[lab3:unit-fail]`. Workflow передаёт `LAB_DEMO=unit-fail`, специальный тест намеренно проваливает утверждение. Исходный код приложения не изменяется.

```cmd
git commit --allow-empty -m "Проверка Unit quality gate [lab3:unit-fail]"
git push origin Miroshnik_EV_VT-232
```

Фактический результат: 13 тестов, 12 успешных, 1 упавший; все четыре метрики покрытия — 100%. Job `unit` завершилась с кодом 1. `integration`, `e2e`, `build` и `release` пропущены.

![Лог падения unit-теста: 12 pass, 1 fail, coverage 100%](screenshots/unit-fail-log.png)

![Провал шага Unit tests and coverage gate](screenshots/unit-fail-step.png)

![Unit failure, последующие стадии skipped](screenshots/unit-fail-pipeline.png)

### 5.2. Покрытие ниже 80% → failure

Для отдельного эксперимента использован маркер `[lab3:low-coverage]`. Запускается команда `npm run test:coverage-demo` с фильтром `--test-name-pattern=missing-token`. Порог 80% не изменяется, но выполняется ограниченный набор тестов.

```cmd
git commit --allow-empty -m "Проверка Coverage quality gate [lab3:low-coverage]"
git push origin Miroshnik_EV_VT-232
```

Фактические значения покрытия:

| Метрика | Обычный прогон | Демонстрация | Порог | Результат |
|:---|---:|---:|---:|:---:|
| Statements | 100% | 46,51% | 80% | FAIL |
| Branches | 100% | 60% | 80% | FAIL |
| Functions | 100% | 33,33% | 80% | FAIL |
| Lines | 100% | 46,51% | 80% | FAIL |

TAP-итог содержит `pass 2`, `fail 0` (включая запись о тестовом файле). Несмотря на отсутствие падений утверждений, c8 выводит ошибки нарушения всех четырёх порогов и завершает job с кодом 1. Последующие зависимые стадии не запускаются.

![Coverage ниже 80%, сообщения c8 о нарушении порогов](screenshots/coverage-fail-log.png)

![Блокировка сборки из-за недостаточного покрытия](screenshots/coverage-fail-pipeline.png)

### 5.3. Критические уязвимости → failure

В обычном прогоне выполнен реальный аудит зависимостей frontend, backend и инструментов тестирования. Получены следующие результаты:

| Компонент | Low | Moderate | High | Critical | Всего |
|:---|---:|---:|---:|---:|---:|
| Frontend | 3 | 5 | 15 | 2 | 25 |
| Backend | 0 | 1 | 8 | 3 | 12 |
| Инструменты тестирования | 0 | 4 | 2 | 0 | 6 |
| **Сумма записей трёх отчётов** | **3** | **10** | **25** | **5** | **43** |

Критический уровень в JSON-отчётах имеют записи `cross-spawn` и `form-data` (frontend), `mongoose`, `proxy-addr` и `tar` (backend). Числа отражают записи npm audit об уязвимых зависимостях, а не количество уникальных CVE.

Скрипт [security.cjs](Laba3_implementation/lab/scripts/security.cjs) проверяет поле `metadata.vulnerabilities.critical` и завершает работу с ненулевым кодом при положительном значении. Job `security` действительно завершилась ошибкой; искусственная подмена отчёта для демонстрации не потребовалась.

![Обычный прогон с ошибкой security и заблокированной сборкой](screenshots/security-block-pipeline.png)

На данном раннем прогоне Security блокировал также Integration. После разделения диагностических тестов и проверок сборки Integration и E2E выполняются независимо от security, но build и release остаются заблокированными.

### 5.4. Lint

ESLint обнаружил 9 ошибок и 0 предупреждений: восемь использований `any` (`api.ts` — 6, `Login.tsx` — 1, `Signup.tsx` — 1) и одну неиспользуемую переменную `error` в `Product.tsx`. Источник: артефакт `lint-report` в GitHub Actions.

![Ошибки ESLint и ненулевой код Security](screenshots/lint-security-annotations.png)

### 5.5. Возврат к штатному режиму

После демонстраций отправлен пустой коммит без специального маркера (`Обычный запуск CI`). В обычном режиме запускается полный набор unit-тестов, без искусственных падений и ограничения покрытия. Блокировки из-за реальных дефектов сохраняются.

### 5.6. Badge и branch protection

Badge статуса CI добавлен в начало настоящего README и привязан к ветке `Miroshnik_EV_VT-232`. Он отображает актуальный статус удалённого пайплайна при просмотре на GitHub.

Для выполнения требования о защите `main` владелец или администратор общего репозитория должен настроить правило защиты: `Settings → Branches` (либо `Rules → Rulesets`), обязательный pull request и `Require status checks to pass before merging`. Для данной лабораторной обязательными являются `unit`, `lint`, `security`, `integration`, `e2e`, `build`; release, запускаемый только на push, не является обязательной PR-проверкой. Правила общего репозитория необходимо согласовать с преподавателем, поскольку они могут затронуть работы других студентов.

**Статус:** включение branch protection на `main` и скриншот настроек не подтверждены. Фактическая блокировка build/release внутри CI подтверждена отдельно. Скриншот отображения badge на GitHub после публикации настоящего отчёта также не предоставлен; сам badge настроен в Markdown.

## 6. Контрольные вопросы

**1. Что такое пирамида тестирования и почему она важна?**

Пирамида тестирования — модель распределения автоматизированных проверок по уровням: множество быстрых unit-тестов, меньше интеграционных и ограниченное число сквозных E2E. Она снижает стоимость сопровождения, ускоряет обратную связь и помогает локализовать дефекты на ранних этапах.

**2. Какие паттерны автоматизации UI вы знаете?**

Page Object Model инкапсулирует локаторы и методы страниц; Page Component Object выделяет повторяющиеся компоненты интерфейса; Screenplay организует тесты вокруг действий и задач пользователя; Data-Driven Testing отделяет тестовые данные от сценариев. В данной работе применяется Page Object Model и отдельные тестовые данные.

**3. Что такое quality gates и зачем они нужны?**

Quality gates — автоматически проверяемые условия качества, без выполнения которых запрещён переход к зависимым стадиям CI/CD. Например, недостаточное покрытие, упавшие тесты и критические уязвимости блокируют сборку и выпуск приложения. Они позволяют предотвратить распространение дефектного кода.

**4. Почему unit-тесты запускаются на каждый коммит, integration — после сборки, а E2E — перед релизом?**

Unit-тесты быстрые и обеспечивают раннее обнаружение регрессий, поэтому их целесообразно запускать при каждом push и pull request. Integration требует подготовленных компонентов и зависимостей, E2E — запущенного приложения и браузера. В данной реализации вместо предварительной production-сборки поднимаются тестовые frontend и backend с MongoDB. Integration выполняется после unit, E2E — после integration, а финальная production-сборка и выпуск кандидата релиза допускаются только после всех обязательных проверок. Это позволяет явно подтвердить статус build skipped при нарушении gate.

## 7. Вывод

В ходе лабораторной работы реализованы автоматизированные тесты трёх уровней для существующего интернет-магазина, применён Page Object Model, построена и обоснована пирамида тестирования, настроен GitHub Actions с блокирующими проверками качества и публикацией отчётов.

В завершённом штатном прогоне успешно выполнены 24 из 25 тестов: 13 unit, 6 integration и 5 E2E. Тест поиска выявил отсутствие необходимой функциональности. Покрытие двух выбранных backend-модулей составило 100%. ESLint выявил 9 ошибок, npm audit — 5 критических записей об уязвимых зависимостях. Отдельные эксперименты подтвердили блокировку сборки при падении unit-теста и при снижении покрытия ниже 80%; реальный аудит подтвердил срабатывание security gate. Сборка и релиз не выполнялись при нарушении условий качества.

Таким образом, автоматизация CI/CD обеспечивает воспроизводимое выявление проблем и блокировку выпуска при нарушении заданных критериев. Исправление бизнес-логики магазина не входило в объём работы. Настройка защиты основной ветки общего репозитория остаётся задачей его администратора и требует подтверждения.
