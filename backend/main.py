import hashlib
import hmac
import re
import secrets
import time
import uuid
from contextlib import asynccontextmanager
from datetime import date, datetime, time as clock_time, timedelta
from typing import Literal

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .database import DEMO, ROOT, db, init_db


SESSION_SECONDS = 7 * 24 * 60 * 60
COOKIE_NAME = 'medical_session'


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title='medical-app API', lifespan=lifespan)
# Only local Expo web development origins. Native Expo is not subject to CORS.
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r'http://(localhost|127\.0\.0\.1):[0-9]+',
    allow_methods=['GET', 'POST', 'PUT', 'PATCH', 'OPTIONS'],
    allow_headers=['Authorization', 'Content-Type', 'X-Medical-Client'],
)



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
    return token


def session_token(request: Request) -> str:
    authorization = request.headers.get('authorization', '')
    if authorization:
        scheme, _, token = authorization.partition(' ')
        return token.strip() if scheme.lower() == 'bearer' else ''
    return request.cookies.get(COOKIE_NAME, '')


def session_result(request: Request, token: str):
    if request.headers.get('x-medical-client') == 'expo':
        return {'ok': True, 'token': token}
    return {'ok': True}


def current_user(request: Request):
    token = session_token(request)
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
def register(body: Register, response: Response, request: Request):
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
        token = create_session(connection, response, user_id)
    return session_result(request, token)


@app.post('/api/login')
def login(body: Login, response: Response, request: Request):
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
        token = create_session(connection, response, user['id'])
    return session_result(request, token)


@app.get('/api/me')
def me(user=Depends(current_user)):
    return user


@app.post('/api/logout')
def logout(request: Request, response: Response):
    token = session_token(request)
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


# Appointment scheduling for fictional doctors in the educational demo.
SLOT_TIMES = tuple(
    f'{hour:02d}:{minute:02d}'
    for hour in range(9, 16)
    for minute in (0, 30)
    if hour != 12
)


def parse_booking_date(value: str) -> date:
    try:
        day = date.fromisoformat(value)
    except ValueError:
        raise HTTPException(400, 'Choose a valid appointment date.')
    if value != day.isoformat():
        raise HTTPException(400, 'Use YYYY-MM-DD for the appointment date.')
    today = date.today()
    if not today <= day <= today + timedelta(days=90):
        raise HTTPException(400, 'Choose a date within the next 90 days.')
    return day


def available_time_on(day: date, slot: str) -> bool:
    if day.weekday() == 6 or slot not in SLOT_TIMES:
        return False
    return datetime.combine(day, clock_time.fromisoformat(slot)) > datetime.now()


def require_doctor(connection, doctor_id: str):
    doctor = connection.execute(
        'SELECT id, name FROM doctors WHERE id = ?',
        (doctor_id,),
    ).fetchone()
    if doctor is None:
        raise HTTPException(404, 'Doctor not found.')
    return doctor


class AppointmentCreate(BaseModel):
    doctor_id: str = Field(min_length=1, max_length=50)
    appointment_date: str = Field(min_length=10, max_length=10)
    appointment_time: str = Field(min_length=5, max_length=5)
    booking_for: Literal['self', 'another'] = 'self'
    patient_name: str = Field(min_length=2, max_length=100)
    age: int | None = Field(default=None, ge=0, le=120)
    gender: Literal['', 'Male', 'Female', 'Other'] = ''
    note: str = Field(default='', max_length=300)


@app.get('/api/doctors/{doctor_id}/availability')
def doctor_availability(doctor_id: str, day: str, user=Depends(current_user)):
    selected = parse_booking_date(day)
    with db() as connection:
        require_doctor(connection, doctor_id)
        occupied = connection.execute(
            '''
            SELECT appointment_time FROM appointments
            WHERE doctor_id = ? AND appointment_date = ? AND status = 'upcoming'
            ''',
            (doctor_id, day),
        ).fetchall()
    taken = {row['appointment_time'] for row in occupied}
    return {
        'day': day,
        'slots': [
            {'time': slot, 'available': available_time_on(selected, slot) and slot not in taken}
            for slot in SLOT_TIMES
        ],
    }


@app.post('/api/appointments', status_code=201)
def create_appointment(body: AppointmentCreate, user=Depends(current_user)):
    day = parse_booking_date(body.appointment_date)
    if not available_time_on(day, body.appointment_time):
        raise HTTPException(400, 'This time is outside the available schedule.')
    patient_name = body.patient_name.strip()
    if len(patient_name) < 2:
        raise HTTPException(400, 'Enter a fictional patient name.')
    appointment_id = uuid.uuid4().hex
    with db() as connection:
        doctor = require_doctor(connection, body.doctor_id)
        result = connection.execute(
            '''
            INSERT INTO appointments (
                id, user_id, doctor_id, appointment_date, appointment_time,
                booking_for, patient_name, age, gender, note, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT DO NOTHING
            RETURNING id
            ''',
            (
                appointment_id, user['id'], body.doctor_id,
                body.appointment_date, body.appointment_time,
                body.booking_for, patient_name, body.age, body.gender,
                body.note.strip(), int(time.time()),
            ),
        ).fetchone()
        if result is None:
            raise HTTPException(409, 'This time was just booked. Select another slot.')
        create_notification(
            connection, user['id'], 'booking', 'Scheduled Appointment',
            f"Demo appointment with {doctor['name']} on {body.appointment_date} at {body.appointment_time}.",
            appointment_id,
        )
    return {'id': appointment_id, 'status': 'upcoming'}


def refresh_demo_appointment_status(connection, user_id: str):
    # Elapsed bookings are completed for the educational calendar only.
    # This does not attest that medical care actually occurred.
    cutoff = datetime.now() - timedelta(minutes=30)
    cutoff_day = cutoff.date().isoformat()
    cutoff_time = cutoff.strftime('%H:%M')
    connection.execute(
        """
        UPDATE appointments
        SET status = 'completed'
        WHERE user_id = ? AND status = 'upcoming'
          AND (appointment_date < ? OR
              (appointment_date = ? AND appointment_time <= ?))
        """,
        (user_id, cutoff_day, cutoff_day, cutoff_time),
    )


@app.get('/api/appointments')
def list_appointments(user=Depends(current_user)):
    with db() as connection:
        refresh_demo_appointment_status(connection, user['id'])
        rows = connection.execute(
            '''
            SELECT a.id, a.doctor_id, d.name AS doctor_name, d.specialty,
                   a.appointment_date, a.appointment_time, a.status
            FROM appointments AS a
            JOIN doctors AS d ON d.id = a.doctor_id
            WHERE a.user_id = ?
            ORDER BY a.appointment_date, a.appointment_time
            ''',
            (user['id'],),
        ).fetchall()
    return [dict(row) for row in rows]


@app.get('/api/appointments/{appointment_id}')
def appointment_details(appointment_id: str, user=Depends(current_user)):
    with db() as connection:
        refresh_demo_appointment_status(connection, user['id'])
        row = connection.execute(
            '''
            SELECT a.id, a.doctor_id, d.name AS doctor_name, d.specialty,
                   a.appointment_date, a.appointment_time, a.booking_for,
                   a.patient_name, a.age, a.gender, a.note, a.status
            FROM appointments AS a
            JOIN doctors AS d ON d.id = a.doctor_id
            WHERE a.id = ? AND a.user_id = ?
            ''',
            (appointment_id, user['id']),
        ).fetchone()
    if row is None:
        raise HTTPException(404, 'Appointment not found.')
    return dict(row)


@app.patch('/api/appointments/{appointment_id}/cancel')
def cancel_appointment(appointment_id: str, user=Depends(current_user)):
    with db() as connection:
        refresh_demo_appointment_status(connection, user['id'])
        result = connection.execute(
            '''
            UPDATE appointments
            SET status = 'cancelled'
            WHERE id = ? AND user_id = ? AND status = 'upcoming'
            RETURNING id, status
            ''',
            (appointment_id, user['id']),
        ).fetchone()
        if result is None:
            existing = connection.execute(
                'SELECT id FROM appointments WHERE id = ? AND user_id = ?',
                (appointment_id, user['id']),
            ).fetchone()
            if existing is None:
                raise HTTPException(404, 'Appointment not found.')
            raise HTTPException(409, 'Only upcoming appointments can be cancelled.')
        create_notification(
            connection, user['id'], 'cancellation', 'Appointment Cancelled',
            'Your demo appointment was cancelled and the time slot is available again.',
            appointment_id,
        )
    return dict(result)


class ReviewCreate(BaseModel):
    rating: int = Field(strict=True, ge=1, le=5)
    comment: str = Field(default='', max_length=500)


def require_review_appointment(connection, appointment_id: str, user_id: str):
    refresh_demo_appointment_status(connection, user_id)
    appointment = connection.execute(
        'SELECT status FROM appointments WHERE id = ? AND user_id = ?',
        (appointment_id, user_id),
    ).fetchone()
    if appointment is None:
        raise HTTPException(404, 'Appointment not found.')
    if appointment['status'] != 'completed':
        raise HTTPException(409, 'Only completed demo appointments can be reviewed.')


@app.get('/api/appointments/{appointment_id}/review')
def get_review(appointment_id: str, user=Depends(current_user)):
    with db() as connection:
        require_review_appointment(connection, appointment_id, user['id'])
        review = connection.execute(
            'SELECT rating, comment, created_at FROM reviews WHERE appointment_id = ?',
            (appointment_id,),
        ).fetchone()
    return dict(review) if review is not None else None


@app.post('/api/appointments/{appointment_id}/review', status_code=201)
def create_review(appointment_id: str, body: ReviewCreate, user=Depends(current_user)):
    with db() as connection:
        require_review_appointment(connection, appointment_id, user['id'])
        result = connection.execute(
            """
            INSERT INTO reviews (appointment_id, rating, comment, created_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT (appointment_id) DO NOTHING
            RETURNING rating, comment, created_at
            """,
            (appointment_id, body.rating, body.comment.strip(), int(time.time())),
        ).fetchone()
        if result is None:
            raise HTTPException(409, 'A review has already been saved for this appointment.')
    return dict(result)


class MessageCreate(BaseModel):
    body: str = Field(min_length=1, max_length=500)


@app.get('/api/messages/{doctor_id}')
def list_messages(doctor_id: str, user=Depends(current_user)):
    with db() as connection:
        require_doctor(connection, doctor_id)
        rows = connection.execute(
            """
            SELECT id, sender, body, created_at
            FROM messages
            WHERE user_id = ? AND doctor_id = ?
            ORDER BY created_at DESC, id DESC
            LIMIT 100
            """,
            (user['id'], doctor_id),
        ).fetchall()
    return [dict(row) for row in reversed(rows)]


@app.post('/api/messages/{doctor_id}', status_code=201)
def send_message(doctor_id: str, body: MessageCreate, user=Depends(current_user)):
    message = body.body.strip()
    if not message:
        raise HTTPException(400, 'Enter a demo message.')

    now = int(time.time() * 1000)
    reply = (
        'Automated demo reply: your test message was saved. '
        'No real doctor receives this chat. For a medical question, contact a healthcare professional.'
    )
    messages = [
        (str(uuid.uuid4()), 'user', message, now),
        (str(uuid.uuid4()), 'demo', reply, now + 1),
    ]
    with db() as connection:
        doctor = require_doctor(connection, doctor_id)
        for message_id, sender, text, timestamp in messages:
            connection.execute(
                """
                INSERT INTO messages (id, user_id, doctor_id, sender, body, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (message_id, user['id'], doctor_id, sender, text, timestamp),
            )
        create_notification(
            connection, user['id'], 'message', 'New Demo Message',
            f"An automated reply is available in the demo chat with {doctor['name']}.",
            doctor_id,
        )
    return [
        {'id': message_id, 'sender': sender, 'body': text, 'created_at': timestamp}
        for message_id, sender, text, timestamp in messages
    ]


def create_notification(connection, user_id: str, kind: str, title: str,
                        body: str, target_id: str):
    preference = connection.execute(
        'SELECT notifications FROM users WHERE id = ?', (user_id,),
    ).fetchone()
    if preference is None or not preference['notifications']:
        return
    connection.execute(
        """
        INSERT INTO notifications (
            id, user_id, kind, title, body, target_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (uuid.uuid4().hex, user_id, kind, title, body, target_id,
         int(time.time() * 1000)),
    )


@app.get('/api/notifications')
def list_notifications(user=Depends(current_user)):
    with db() as connection:
        rows = connection.execute(
            """
            SELECT id, kind, title, body, target_id, created_at, is_read
            FROM notifications
            WHERE user_id = ?
            ORDER BY created_at DESC, id DESC
            LIMIT 100
            """,
            (user['id'],),
        ).fetchall()
        count = connection.execute(
            'SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0',
            (user['id'],),
        ).fetchone()
    return {'items': [dict(row) for row in rows], 'unread': count['count']}


@app.patch('/api/notifications/read-all')
def read_all_notifications(user=Depends(current_user)):
    with db() as connection:
        connection.execute(
            'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
            (user['id'],),
        )
    return {'unread': 0}


@app.patch('/api/notifications/{notification_id}/read')
def read_notification(notification_id: str, user=Depends(current_user)):
    with db() as connection:
        row = connection.execute(
            """
            UPDATE notifications SET is_read = 1
            WHERE id = ? AND user_id = ?
            RETURNING id
            """,
            (notification_id, user['id']),
        ).fetchone()
        if row is None:
            raise HTTPException(404, 'Notification not found.')
    return {'id': notification_id, 'is_read': 1}


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=254)
    phone: str = Field(default='', max_length=25)
    birth: str = Field(default='', max_length=10)


@app.patch('/api/me')
def update_profile(body: ProfileUpdate, user=Depends(current_user)):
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
    try:
        with db() as connection:
            row = connection.execute(
                """
                UPDATE users SET name = ?, email = ?, phone = ?, birth = ?
                WHERE id = ?
                RETURNING id, name, email, phone, birth, notifications
                """,
                (name, email, phone, body.birth, user['id']),
            ).fetchone()
            if row is None:
                raise HTTPException(404, 'Account not found.')
    except Exception as error:
        if getattr(error, 'sqlstate', None) == '23505' or getattr(error, 'sqlite_errorname', '') == 'SQLITE_CONSTRAINT_UNIQUE':
            raise HTTPException(409, 'This email or phone is already used.') from error
        raise
    return dict(row)


class NotificationPreference(BaseModel):
    enabled: bool = Field(strict=True)


@app.patch('/api/settings/notifications')
def set_notification_preference(body: NotificationPreference, user=Depends(current_user)):
    with db() as connection:
        connection.execute(
            'UPDATE users SET notifications = ? WHERE id = ?',
            (int(body.enabled), user['id']),
        )
    return {'enabled': body.enabled}


class PasswordChange(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


@app.post('/api/settings/password')
def change_password(body: PasswordChange, request: Request, user=Depends(current_user)):
    if body.current_password == body.new_password:
        raise HTTPException(400, 'Choose a different password.')
    with db() as connection:
        row = connection.execute('SELECT password_hash FROM users WHERE id = ?', (user['id'],)).fetchone()
        if row is None or not verify_password(body.current_password, row['password_hash']):
            raise HTTPException(403, 'Current password is incorrect.')
        changed = connection.execute(
            'UPDATE users SET password_hash = ? WHERE id = ? AND password_hash = ? RETURNING id',
            (password_hash(body.new_password), user['id'], row['password_hash']),
        ).fetchone()
        if changed is None:
            raise HTTPException(409, 'Password changed. Try again.')
        connection.execute(
            'DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?',
            (user['id'], digest(session_token(request))),
        )
    return {'ok': True}


class AccountDeletion(BaseModel):
    password: str = Field(min_length=1, max_length=128)
    confirmation: Literal['DELETE']


@app.post('/api/settings/delete-account')
def delete_account(body: AccountDeletion, response: Response, user=Depends(current_user)):
    with db() as connection:
        row = connection.execute('SELECT password_hash FROM users WHERE id = ?', (user['id'],)).fetchone()
        if row is None or not verify_password(body.password, row['password_hash']):
            raise HTTPException(403, 'Current password is incorrect.')
        deleted = connection.execute(
            'DELETE FROM users WHERE id = ? AND password_hash = ? RETURNING id',
            (user['id'], row['password_hash']),
        ).fetchone()
        if deleted is None:
            raise HTTPException(409, 'Account changed. Try again.')
    response.delete_cookie(COOKIE_NAME, httponly=True, samesite='strict')
    return {'ok': True}


@app.get('/api/demo-payments')
def list_demo_payments(user=Depends(current_user)):
    with db() as connection:
        refresh_demo_appointment_status(connection, user['id'])
        rows = connection.execute(
            """
            SELECT a.id, a.doctor_id, d.name AS doctor_name, a.appointment_date,
                   a.appointment_time, a.status, COALESCE(p.amount, d.price) AS price,
                   p.id AS payment_id
            FROM appointments AS a
            JOIN doctors AS d ON d.id = a.doctor_id
            LEFT JOIN demo_payments AS p ON p.appointment_id = a.id
            WHERE a.user_id = ?
            ORDER BY a.appointment_date, a.appointment_time
            """, (user['id'],),
        ).fetchall()
    return [{**dict(row), 'paid': row['payment_id'] is not None} for row in rows]


@app.post('/api/demo-payments/{appointment_id}')
def simulate_payment(appointment_id: str, user=Depends(current_user)):
    with db() as connection:
        refresh_demo_appointment_status(connection, user['id'])
        # Updating the row serializes payment and cancellation in PostgreSQL.
        row = connection.execute(
            'UPDATE appointments SET status = status WHERE id = ? AND user_id = ? RETURNING status, doctor_id',
            (appointment_id, user['id']),
        ).fetchone()
        if row is None:
            raise HTTPException(404, 'Appointment not found.')
        existing = connection.execute(
            'SELECT id, amount FROM demo_payments WHERE appointment_id = ?', (appointment_id,),
        ).fetchone()
        if existing is not None:
            return {**dict(existing), 'demo': True}
        if row['status'] != 'upcoming':
            raise HTTPException(409, 'Only upcoming demo appointments can be paid.')
        doctor = connection.execute('SELECT price FROM doctors WHERE id = ?', (row['doctor_id'],)).fetchone()
        payment_id = uuid.uuid4().hex
        amount = doctor['price']
        connection.execute(
            'INSERT INTO demo_payments (id, appointment_id, amount, created_at) VALUES (?, ?, ?, ?)',
            (payment_id, appointment_id, amount, int(time.time() * 1000)),
        )
    return {'id': payment_id, 'amount': amount, 'demo': True}


@app.get('/', include_in_schema=False)
def root():
    return {'name': 'medical-app', 'frontend': 'React Native / Expo', 'docs': '/docs'}
