# medical-app

Учебный проект медицинского интерфейса. Этап 2: стартовый экран, приветственная страница и базовый сервер FastAPI. Стартовый экран автоматически открывает Welcome Screen. Кнопки Log In и Sign Up сообщают, что соответствующие страницы будут добавлены на этапах 3 и 4. Медицинских данных нет. Авторизация, PostgreSQL и другие страницы добавляются на следующих этапах.

## Windows / PowerShell

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe start.py
```

Сайт: http://127.0.0.1:8000/

Проверка сервера: http://127.0.0.1:8000/api/health

Документация: http://127.0.0.1:8000/docs

Исходники интерфейса находятся в `frontend/src`; готовая сборка находится в `frontend/dist`. Node.js не требуется для запуска. Для редактирования TypeScript с установленным компилятором: `cd frontend`, `tsc -p tsconfig.json`. После изменения HTML или CSS скопируйте соответствующий файл из `src` в `dist`.
