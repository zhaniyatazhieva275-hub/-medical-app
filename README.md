# medical-app

Мобильное веб-приложение дерматологического центра, разработанное по макету Figma. Проект объединяет каталог врачей, расписание приёмов, личный кабинет и управление записями в едином интерфейсе.

> Учебный проект в разработке. Профили врачей и медицинские сведения демонстрационные. Не используйте реальные медицинские данные или банковские реквизиты. Оплата и чат предназначены для демонстрации, а не для оказания медицинских услуг.

## Функциональность проекта

- Стартовый экран и приветственная страница.
- Регистрация, вход и управление аккаунтом.
- Главная страница и каталог врачей.
- Поиск, фильтрация и избранное.
- Профили врачей с локальными аватарами.
- Календарь, выбор времени и запись на приём.
- История записей, отмена приёма и отзывы.
- Личный кабинет, редактирование профиля и настройки.
- Уведомления, демонстрационный чат и демонстрационная оплата.

Перечень описывает целевую функциональность проекта; доступные возможности зависят от текущего состояния репозитория.

## Технологии

| Компонент | Технология |
| --- | --- |
| Frontend | HTML, CSS, TypeScript |
| Backend | Python, FastAPI, Uvicorn |
| Database | PostgreSQL, Psycopg |
| Database administration | pgAdmin 4 |
| API | REST API, Swagger UI |
| Design | Figma |
| Version control | Git, GitHub |

## Установка и запуск

Требуется Python 3.11 или 3.12. Для работы с базой данных потребуется PostgreSQL. Готовая сборка интерфейса включена в проект, поэтому npm для обычного запуска не требуется.

Клонируйте репозиторий:

```powershell
git clone https://github.com/zhaniyatazhieva275-hub/-medical-app.git medical-app
cd medical-app
```

Создайте виртуальное окружение и установите зависимости:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### Подключение PostgreSQL

Если в текущей версии присутствует `.env.example`, создайте базу `medical_app` через pgAdmin 4. В Query Tool, подключённом к базе `postgres`, выполните один раз:

```sql
CREATE DATABASE medical_app;
```

Создайте локальный файл настроек:

```powershell
if (!(Test-Path .env)) {
    Copy-Item .env.example .env
}
notepad .env
```

Укажите параметры своего сервера:

```ini
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=medical_app
DB_USER=postgres
DB_PASSWORD=YOUR_PASSWORD
```

Замените `YOUR_PASSWORD` на собственный пароль PostgreSQL. Не публикуйте `.env` в GitHub.

После появления модуля базы данных проверьте подключение:

```powershell
.\.venv\Scripts\python.exe check_database.py
```

### Запуск сервера

```powershell
.\.venv\Scripts\python.exe start.py
```

- Приложение: http://127.0.0.1:8000/
- Документация API: http://127.0.0.1:8000/docs
- Проверка состояния API: http://127.0.0.1:8000/api/health

## Архитектура

Клиентская часть отвечает за отображение интерфейса и отправку HTTP-запросов. FastAPI обрабатывает запросы, выполняет проверку данных и взаимодействует с PostgreSQL. База данных предназначена для хранения аккаунтов, сессий, врачей, избранного, записей, отзывов, сообщений и уведомлений.

## Структура проекта

Целевая структура репозитория:

```text
medical-app/
├── backend/
│   ├── main.py
│   └── database.py
├── database/
│   ├── schema.sql
│   └── queries.sql
├── frontend/
│   ├── src/
│   ├── public/assets/
│   ├── dist/
│   └── tsconfig.json
├── tests/
│   └── test_api.py
├── .env.example
├── .gitignore
├── check_database.py
├── requirements.txt
├── start.py
└── README.md
```

## Команда проекта

- [zhaniyatazhieva275-hub](https://github.com/zhaniyatazhieva275-hub)
- [Aigerim11111111](https://github.com/Aigerim11111111)

## Дизайн

Интерфейс основан на [макете Medical Health Mobile App — Dermatology App](https://www.figma.com/design/0icPpWLEIG4G9enRV2nOJq/Medical-Health-Mobile-App-Dermatology-App-Ui-Kit-Doctor-Mobile-App--Community-?node-id=0-1). Используются сине-белая цветовая палитра, скруглённые карточки и мобильная навигация. Перед публичным распространением необходимо проверить условия использования исходного макета и его логотипа.
