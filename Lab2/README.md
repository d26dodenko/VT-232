ЛАБОРАТОРНАЯ РАБОТА №2
Интеграционное и API-тестирование 
ФИО студента	Эльхефнави Шехабельдин Мохамед Мохамед Набих Мохамед
Группа	ВТ-232
Преподаватель	Доденко Олег Павлович

1. Цель работы
Освоить тестирование REST API на примере открытого публичного сервиса: научиться строить в Postman коллекцию запросов, писать автоматические проверки и анализировать расхождения между документацией и фактическим поведением API. 
2. Тестируемая система
Сервис: Restful-Booker — открытое учебное API бронирования отелей.
Базовый URL: https://restful-booker.herokuapp.com
Документация: https://restful-booker.herokuapp.com/apidoc/index.html 
Тестируемые эндпоинты
Метод	Эндпоинт	Назначение	Авторизация
POST	/auth	Получение токена (логин admin, пароль password123)	Нет
GET	/ping	Проверка работоспособности сервиса	Нет
GET	/booking	Список идентификаторов бронирований	Нет
GET	/booking/{id}	Получение бронирования по ID	Нет
POST	/booking	Создание бронирования	Нет
PUT	/booking/{id}	Полное обновление бронирования	Да (Cookie token)
PATCH	/booking/{id}	Частичное обновление бронирования	Да (Cookie token)
DELETE	/booking/{id}	Удаление бронирования	Да (Cookie token)
3. Структура коллекции Postman
Коллекция: LabAPI_Elhefnawi
Окружение: LabAPI_Env 
Переменные окружения
Переменная	Значение
baseUrl	https://restful-booker.herokuapp.com
token	заполняется автоматически из POST /auth
bookingId	заполняется автоматически из POST /booking
Папки коллекции
•	Auth — POST /auth (получение токена)
•	Booking — GET /booking, POST /booking, GET /booking/{id}, PUT /booking/{id}, PATCH /booking/{id}, DELETE /booking/{id}, GET /booking/{id} (после удаления)
•	Health — GET /ping
•	Negative — негативные тесты (неверный логин, несуществующий ID, запрос без токена, некорректный JSON)
Автоматизация
•	В POST /auth скрипт сохраняет токен в переменную окружения token.
•	В POST /booking скрипт сохраняет bookingid в переменную bookingId.
•	Цепочка сценариев работает без ручного вмешательства через Collection Runner.
4. Таблица тест-кейсов
ID	Эндпоинт	Тип	Входные данные	Ожидаемый результат	Фактический результат	Статус
TC-01	POST /auth	Позитивный	admin / password123	200, есть token	200, token получен	PASS
TC-02	GET /ping	Позитивный	—	200	201 Created	PASS (с особенностью)
TC-03	GET /booking	Позитивный	—	200, массив	200, массив bookingid	PASS
TC-04	POST /booking	Позитивный	Валидный JSON бронирования	200/201, есть bookingid	200, bookingid получен	PASS
TC-05	GET /booking/{id}	Позитивный	bookingId из TC-04	200, данные бронирования	200, данные получены	PASS
TC-06	PUT /booking/{id}	Позитивный	Cookie token + полный JSON	200, данные обновлены	200, lastname обновлён	PASS
TC-07	PATCH /booking/{id}	Позитивный	Cookie token + частичный JSON	200, часть полей обновлена	200, lastname = Patched	PASS
TC-08	DELETE /booking/{id}	Позитивный	Cookie token	201/204	201 Created	PASS (с особенностью)
TC-09	GET /booking/{id} после удаления	Позитивный	bookingId удалённого	404	404 Not Found	PASS
TC-10	POST /auth неверный логин	Негативный	wrong / wrong	401	200, без token	PASS (с особенностью)
TC-11	GET /booking/999999	Негативный	несуществующий ID	404	404 Not Found	PASS
TC-12	DELETE /booking/279 без токена	Негативный	без Cookie	401/403	403 Forbidden	PASS
TC-13	POST /booking некорректный JSON	Негативный	{ "firstname": "Test"	400/500	400 Bad Request	PASS
5. Результаты прогона Collection Runner
Iterations: 1
Duration: 8s 640ms
All tests: 31
Passed: 31
Failed: 0
Errors: 0
Avg. Resp. Time: 556 ms
Скриншоты прогона приложены в папке Lab2.
6. Таблица расхождений (Discrepancies)
№	Запрос	Ожидалось (REST/документация)	Получено	Вывод
1	GET /ping	200 OK	201 Created	Особенность API
2	DELETE /booking/{id}	204 No Content	201 Created	Особенность API (нестандартный код)
3	POST /booking	201 Created	200 OK	Особенность API
4	POST /auth (неверный логин)	401 Unauthorized	200 OK (без token)	Особенность API
5	PUT/PATCH/DELETE без токена	401 Unauthorized	403 Forbidden	Особенность (403 вместо 401)
6	Срок жизни токена	—	~10 минут, затем 403	Особенность API
7	PUT /booking/{id} при истёкшем токене	200 OK	403/405	Дефект/особенность
7. Найденные дефекты (Bug Reports)
BUG-1: Нестандартный код ответа для DELETE
•	Шаги: POST /auth → POST /booking → DELETE /booking/{id}
•	Ожидаемый результат: 204 No Content
•	Фактический результат: 201 Created
•	Серьёзность: Low (особенность API, не влияет на функциональность)
BUG-2: GET /ping возвращает 201
•	Шаги: GET /ping
•	Ожидаемый результат: 200 OK
•	Фактический результат: 201 Created
•	Серьёзность: Low
BUG-3: Токен живёт ~10 минут
•	Шаги: получить токен → подождать >10 минут → выполнить PUT/PATCH/DELETE
•	Ожидаемый результат: токен валиден до явного истечения
•	Фактический результат: 403 Forbidden
•	Серьёзность: Medium (влияет на автоматизацию)
BUG-4: POST /auth с неверными данными возвращает 200 OK
•	Шаги: POST /auth с {"username":"wrong","password":"wrong"}
•	Ожидаемый результат: 401 Unauthorized
•	Фактический результат: 200 OK (тело без token)
•	Серьёзность: Medium
BUG-5: 403 вместо 401 при отсутствии токена
•	Шаги: DELETE /booking/{id} без Cookie
•	Ожидаемый результат: 401 Unauthorized
•	Фактический результат: 403 Forbidden
•	Серьёзность: Low
8. Выводы
В ходе лабораторной работы было освоено тестирование REST API на примере публичного сервиса Restful-Booker. Создана коллекция Postman LabAPI_Elhefnawi с переменными окружения baseUrl, token, bookingId и папками Auth, Booking, Health, Negative. 
Автоматизировано получение токена и сохранение bookingid через скрипты вкладки Tests. Составлено 13 тест-кейсов (позитивные, негативные, граничные), для каждого запроса добавлено не менее 3 автоматических проверок. Вся цепочка сценариев успешно выполнена через Collection Runner: 31 passed, 0 failed. 
В ходе тестирования выявлены расхождения между документацией и фактическим поведением API (нестандартные коды ответов для /ping и DELETE, ограниченное время жизни токена, возврат 200 вместо 401 при неверном логине). Эти расхождения оформлены в виде таблицы и баг-репортов. 
Тестирование API важно для качества ПО, так как позволяет выявлять несоответствия контракту, проблемы авторизации и нестабильность поведения сервиса до того, как они повлияют на конечных пользователей. 
Титульный лист

 

