# medical-app

**React Native · Expo · TypeScript · FastAPI · PostgreSQL**

`medical-app` — учебное мобильное приложение дерматологического центра, разработанное на основе макета Figma. Оно объединяет каталог врачей, запись на приём, историю посещений, уведомления и личный кабинет в одном интерфейсе.

> Проект предназначен для демонстрации возможностей мобильной разработки. Все врачи и услуги вымышлены, переписка автоматизирована, оплата имитируется. Приложение не оказывает медицинские услуги и не обрабатывает реальные платежи. Для тестирования используйте только вымышленные данные.

## Содержание

- [Функциональность](#функциональность)
- [Технологии](#технологии)
- [Архитектура](#архитектура)
- [Структура проекта](#структура-проекта)
- [Установка и запуск](#установка-и-запуск)
- [REST API](#rest-api)
- [База данных](#база-данных)
- [Тестирование](#тестирование)
- [Безопасность](#безопасность)

## Функциональность

| Модуль | Возможности |
| --- | --- |
| Авторизация | Стартовый экран, приветствие, регистрация, вход и выход |
| Home | Главная страница, календарь, список врачей и быстрые переходы |
| Doctors | Каталог, поиск, сортировка, фильтры, профиль врача |
| Favorites | Избранные врачи и услуги |
| Schedule | Выбор даты и свободного времени, подтверждение записи |
| Appointments | Детали, история, отмена и повторная запись |
| Review | Оценка от 1 до 5 звёзд и комментарий после завершённой записи |
| Messages | Демонстрационные диалоги и история сообщений |
| Notifications | Уведомления о записях и сообщениях, отметка прочтения |
| Profile | Личный кабинет и редактирование данных |
| Settings | Настройки уведомлений, смена пароля, удаление аккаунта |
| Payment | Демонстрационная оплата и история платежей |
| Help Center | FAQ, поиск по вопросам, информация о приложении |

## Технологии

| Компонент | Технология |
| --- | --- |
| Mobile frontend | React Native, React |
| Платформа | Expo SDK 58 (версия указана в `mobile/package.json`) |
| Язык frontend | TypeScript, TSX |
| Навигация | Expo Router |
| Оформление | React Native StyleSheet |
| Сборка | Metro, Expo CLI |
| Управление состоянием | React Hooks, Context API |
| Хранение токена | Expo SecureStore (Android/iOS) |
| Backend | Python, FastAPI, Uvicorn |
| База данных | PostgreSQL, Psycopg |
| Документация API | Swagger UI, OpenAPI |
| Проектирование | Figma |
| Контроль версий | Git, GitHub |

## Архитектура

```mermaid
flowchart TD
    A[React Native + Expo] -->|REST API / JSON| B[FastAPI]
    B -->|SQL / Psycopg| C[(PostgreSQL)]
    C -->|Результаты запросов| B
    B -->|HTTP-ответы| A
    A --- D[Expo Router]
    A --- E[SecureStore]
```

Мобильный интерфейс состоит из React-компонентов. Expo Router управляет переходами между экранами. Контекст авторизации хранит состояние пользователя, а API-клиент выполняет HTTP-запросы к FastAPI. Сервер проверяет данные, права доступа и бизнес-правила, затем работает с PostgreSQL.

## Структура проекта

```text
medical-app/
├── mobile/
│   ├── app/                     # Маршруты Expo Router
│   │   ├── (private)/           # Экраны авторизованного пользователя
│   │   ├── _layout.tsx          # Корневой layout
│   │   ├── index.tsx            # Стартовый экран
│   │   ├── welcome.tsx
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── src/
│   │   ├── screens/             # Компоненты экранов
│   │   │   ├── Auth.tsx
│   │   │   ├── Doctors.tsx
│   │   │   ├── Appointments.tsx
│   │   │   ├── Communication.tsx
│   │   │   └── Account.tsx
│   │   ├── api.ts               # API-клиент
│   │   ├── session.tsx          # Контекст авторизации
│   │   ├── ui.tsx               # Общие UI-компоненты и стили
│   │   └── data.ts              # Демонстрационные данные
│   ├── assets/                  # Логотип и аватары
│   ├── app.json                 # Конфигурация Expo
│   ├── package.json             # npm-зависимости
│   └── tsconfig.json
├── backend/
│   ├── main.py                  # REST API
│   └── database.py              # Подключение к БД
├── database/
│   └── schema.sql               # SQL-схема
├── tests/                       # Автоматизированные API-тесты
├── .env.example                 # Пример настроек БД
├── requirements.txt             # Python-зависимости
├── check_database.py            # Проверка подключения и таблиц
├── install-expo.ps1             # Установка Expo и проверка сборки
├── start.py                     # Запуск FastAPI
└── README.md
```

## Установка и запуск

### 1. Требования

- Node.js 22.13+ (поддерживаемая версия LTS), npm;
- Python 3.11 или 3.12;
- PostgreSQL, при необходимости pgAdmin 4;
- Expo Go, совместимый с SDK проекта, для запуска на телефоне;
- Git.

### 2. Получение проекта

```powershell
git clone https://github.com/zhaniyatazhieva275-hub/-medical-app.git medical-app
cd medical-app
```

Если репозиторий уже скачан, перейдите в его корневую папку.

### 3. Python и FastAPI

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Если виртуальное окружение уже настроено, повторно создавать его не нужно.

### 4. Настройка PostgreSQL

Создайте базу `medical_app` в pgAdmin 4. Для новой базы можно выполнить в Query Tool, подключённом к базе `postgres`:

```sql
CREATE DATABASE medical_app;
```

Если база уже существует, используйте её.

В корне проекта создайте `.env` на основе `.env.example`, не перезаписывая существующие настройки:

```powershell
if (!(Test-Path .env)) {
    Copy-Item .env.example .env
}
notepad .env
```

Пример содержимого `.env`:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=medical_app
DB_USER=postgres
DB_PASSWORD=YOUR_LOCAL_PASSWORD
```

Замените `YOUR_LOCAL_PASSWORD` своим локальным паролем. Не публикуйте `.env` в GitHub.

Проверка подключения и создание недостающих таблиц:

```powershell
.\.venv\Scripts\python.exe check_database.py
```

### 5. Установка зависимостей Expo

Из корня проекта:

```powershell
cd mobile
npm install
npx expo install --fix
cd ..
```

Альтернативный способ — скрипт `install-expo.ps1`, который также запускает проверку TypeScript и экспорт Android-бандла:

```powershell
powershell -ExecutionPolicy Bypass -File .\install-expo.ps1
```

### 6. Запуск приложения

Откройте два терминала. Для демонстрации на телефоне используйте одну доверенную частную Wi-Fi сеть.

**Терминал 1 — FastAPI (корень проекта):**

```powershell
.\.venv\Scripts\python.exe start.py --host 0.0.0.0
```

**Терминал 2 — Expo (из корня проекта):**

```powershell
cd mobile
npx expo start --lan
```

Откройте Expo Go на телефоне и отсканируйте QR-код. На Android при наличии соответствующей функции можно ввести адрес `exp://...` из терминала вручную.

Для локального просмотра в браузере запустите FastAPI без `--host 0.0.0.0` и нажмите `w` в терминале Expo. Порт 8000 принадлежит API, а интерфейс запускается через Expo (обычно порт 8081).

### 7. Подключение телефона к API

Приложение пытается определить адрес API по адресу Expo. Если соединение отсутствует, выполните `ipconfig` на компьютере и найдите IPv4-адрес активного Wi-Fi адаптера. Создайте файл `mobile/.env`:

```dotenv
EXPO_PUBLIC_API_URL=http://192.168.1.100:8000
```

Замените пример адреса на IPv4 своего компьютера. Для стандартного Android Emulator используется `http://10.0.2.2:8000`, для браузера на том же ПК — `http://127.0.0.1:8000`.

После изменения настроек перезапустите Expo:

```powershell
npx expo start --lan --clear
```

Проверка API: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health). Документация: [Swagger UI](http://127.0.0.1:8000/docs).

## REST API

| Метод | Endpoint | Назначение |
| --- | --- | --- |
| GET | `/api/health` | Проверка API и БД |
| POST | `/api/register` | Регистрация |
| POST | `/api/login` | Вход |
| GET / PATCH | `/api/me` | Просмотр и изменение профиля |
| POST | `/api/logout` | Выход |
| GET | `/api/favorites` | Избранное |
| PUT | `/api/favorites/{kind}/{item_id}` | Изменение избранного |
| GET | `/api/doctors/{doctor_id}/availability` | Свободное время |
| GET / POST | `/api/appointments` | История и создание записи |
| GET | `/api/appointments/{appointment_id}` | Детали записи |
| PATCH | `/api/appointments/{appointment_id}/cancel` | Отмена |
| GET / POST | `/api/appointments/{appointment_id}/review` | Отзыв |
| GET / POST | `/api/messages/{doctor_id}` | Переписка |
| GET | `/api/notifications` | Уведомления |
| PATCH | `/api/notifications/read-all` | Прочитать все |
| PATCH | `/api/notifications/{notification_id}/read` | Прочитать уведомление |
| PATCH | `/api/settings/notifications` | Настройки уведомлений |
| POST | `/api/settings/password` | Смена пароля |
| POST | `/api/settings/delete-account` | Удаление аккаунта |
| GET | `/api/demo-payments` | История демонстрационных платежей |
| POST | `/api/demo-payments/{appointment_id}` | Демонстрационная оплата |

Мобильный клиент использует заголовок `Authorization: Bearer <token>` для защищённых запросов. Полный контракт запросов и ответов доступен через Swagger UI.

## База данных

Основная база — PostgreSQL. Схема включает 10 таблиц:

| Таблица | Назначение |
| --- | --- |
| `users` | Аккаунты и настройки пользователей |
| `sessions` | Хеши токенов и срок действия сессии |
| `doctors` | Демонстрационные врачи |
| `favorites` | Избранные врачи |
| `favorite_services` | Избранные услуги |
| `appointments` | Записи на приём |
| `reviews` | Оценки и отзывы |
| `messages` | Демонстрационная переписка |
| `notifications` | Уведомления |
| `demo_payments` | Демонстрационные платежи |

Внешние ключи связывают данные пользователей, врачей и записей. Ограничения базы и проверки API предотвращают повторное бронирование одного активного слота, повторные отзывы и повторную оплату.

## Тестирование

**Backend — из корня проекта:**

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

Автоматизированные тесты используют отдельную SQLite-базу для проверки API, включая мобильную авторизацию. Для обычной работы используется PostgreSQL.

**Mobile — из папки `mobile`:**

```powershell
npm run typecheck
npm run build
```

`npm run build` экспортирует Android JavaScript-бандл; это не сборка APK. Для интерактивной проверки экранов используйте Expo Go.

## Безопасность

- Пароли хешируются с использованием PBKDF2 и индивидуальной соли.
- Сервер хранит хеши токенов сессий и проверяет права доступа к записям.
- На мобильных устройствах токен хранится в Expo SecureStore; в веб-версии — в памяти приложения.
- Используйте только вымышленные данные и уникальный тестовый пароль.
- HTTP-подключение предназначено исключительно для локальной разработки в доверенной сети. Не открывайте API или PostgreSQL в публичный интернет. Для реальной эксплуатации необходимы HTTPS и дополнительные меры защиты.
- Не публикуйте `.env`, `.venv`, `node_modules` и локальные файлы БД.

---

**medical-app** — учебный проект мобильной разработки на React Native и Expo.
