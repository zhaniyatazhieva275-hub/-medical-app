import hashlib
import hmac
import re
import secrets
import time
import uuid
from contextlib import asynccontextmanager
from datetime import date

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .database import DEMO, ROOT, db, init_db


SESSION_SECONDS = 7 * 24 * 60 * 60
COOKIE_NAME = 'medical_session'


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title='medical-app API', lifespan=lifespan)


class Register(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=8, max_length=128)
    phone: str = Field(default='', max_length=25)
    birth: str = Field(default='', max_length=10)


class Login(BaseModel):
    identifier: str = Field(min_length=1, max_length=254)
    password: str = Field(min_length=1, max_length=128)


def digest(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def password_hash(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    hashed = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode(),
        bytes.fromhex(salt),
        310000,
    ).hex()
    return f'{salt}:{hashed}'


def verify_password(password: str, stored: str) -> bool:
    return hmac.compare_digest(
        password_hash(password, stored.split(':')[0]),
        stored,
    )


def normalize_phone(value: str) -> str:
    if not value.strip():
        return ''
    if not re.fullmatch(r'\+?[\d\s().-]+', value):
        raise HTTPException(400, 'Enter a valid fictional phone number.')
    digits = re.sub(r'\D', '', value)
    if not 7 <= len(digits) <= 15:
        raise HTTPException(400, 'Enter a valid fictional phone number.')
    return digits


def create_session(connection, response: Response, user_id: str):
    token = secrets.token_urlsafe(32)
    now = int(time.time())
    connection.execute('DELETE FROM sessions WHERE expires <= ?', (now,))
    connection.execute(
        'INSERT INTO sessions (token_hash, user_id, expires) VALUES (?, ?, ?)',
        (digest(token), user_id, now + SESSION_SECONDS),
    )
    response.set_cookie(
        COOKIE_NAME,
        token,
        httponly=True,
        samesite='strict',
        max_age=SESSION_SECONDS,
    )


def current_user(request: Request):
    token = request.cookies.get(COOKIE_NAME, '')
    with db() as connection:
        user = connection.execute(
            '''
            SELECT u.id, u.name, u.email, u.phone, u.birth, u.notifications
            FROM users AS u
            JOIN sessions AS s ON s.user_id = u.id
            WHERE s.token_hash = ? AND s.expires > ?
            ''',
            (digest(token), int(time.time())),
        ).fetchone()
    if user is None:
        raise HTTPException(401, 'Please log in.')
    return dict(user)


@app.get('/api/health')
def health():
    with db() as connection:
        connection.execute('SELECT 1').fetchone()
    return {'status': 'ok', 'database': 'demo SQLite' if DEMO else 'PostgreSQL'}


@app.post('/api/register', status_code=201)
def register(body: Register, response: Response):
    name = body.name.strip()
    email = body.email.strip().lower()
    phone = normalize_phone(body.phone)

    if len(name) < 2 or not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+', email):
        raise HTTPException(400, 'Enter a valid fictional name and email.')
    if body.birth:
        try:
            birth = date.fromisoformat(body.birth)
        except ValueError:
            raise HTTPException(400, 'Invalid birth date.')
        if birth > date.today():
            raise HTTPException(400, 'Birth date cannot be in the future.')

    user_id = uuid.uuid4().hex
    with db() as connection:
        result = connection.execute(
            '''
            INSERT INTO users (id, name, email, password_hash, phone, birth)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT DO NOTHING
            RETURNING id
            ''',
            (user_id, name, email, password_hash(body.password), phone, body.birth),
        ).fetchone()
        if result is None:
            raise HTTPException(409, 'An account with this email or phone already exists.')
        create_session(connection, response, user_id)
    return {'ok': True}


@app.post('/api/login')
def login(body: Login, response: Response):
    identifier = body.identifier.strip()
    if '@' in identifier:
        sql = 'SELECT id, password_hash FROM users WHERE email = ?'
        value = identifier.lower()
    else:
        sql = "SELECT id, password_hash FROM users WHERE phone = ? AND phone <> ''"
        value = normalize_phone(identifier)

    with db() as connection:
        user = connection.execute(sql, (value,)).fetchone()
        if user is None or not verify_password(body.password, user['password_hash']):
            raise HTTPException(401, 'Incorrect login or password.')
        create_session(connection, response, user['id'])
    return {'ok': True}


@app.get('/api/me')
def me(user=Depends(current_user)):
    return user


@app.post('/api/logout')
def logout(request: Request, response: Response):
    token = request.cookies.get(COOKIE_NAME, '')
    with db() as connection:
        connection.execute('DELETE FROM sessions WHERE token_hash = ?', (digest(token),))
    response.delete_cookie(COOKIE_NAME, httponly=True, samesite='strict')
    return {'ok': True}



@app.get('/api/favorites')
def get_favorites(user=Depends(current_user)):
    with db() as connection:
        doctors = connection.execute(
            'SELECT doctor_id FROM favorites WHERE user_id = ? ORDER BY doctor_id',
            (user['id'],),
        ).fetchall()
        services = connection.execute(
            'SELECT service_id FROM favorite_services WHERE user_id = ? ORDER BY service_id',
            (user['id'],),
        ).fetchall()
    return {
        'doctors': [row['doctor_id'] for row in doctors],
        'services': [row['service_id'] for row in services],
    }


class FavoriteChange(BaseModel):
    saved: bool


@app.put('/api/favorites/{kind}/{item_id}')
def change_favorite(kind: str, item_id: str, body: FavoriteChange,
                    user=Depends(current_user)):
    if kind == 'doctors':
        table, column = 'favorites', 'doctor_id'
    elif kind == 'services':
        table, column = 'favorite_services', 'service_id'
    else:
        raise HTTPException(404, 'Unknown favorite type.')

    with db() as connection:
        item = connection.execute(
            'SELECT id FROM doctors WHERE id = ?',
            (item_id,),
        ).fetchone()
        if item is None:
            raise HTTPException(404, 'Item not found.')

        if body.saved:
            connection.execute(
                f'INSERT INTO {table} (user_id, {column}) VALUES (?, ?) '
                f'ON CONFLICT (user_id, {column}) DO NOTHING',
                (user['id'], item_id),
            )
        else:
            connection.execute(
                f'DELETE FROM {table} WHERE user_id = ? AND {column} = ?',
                (user['id'], item_id),
            )
    return {'saved': body.saved}


app.mount(
    '/',
    StaticFiles(directory=ROOT / 'frontend' / 'dist', html=True),
    name='frontend',
)
