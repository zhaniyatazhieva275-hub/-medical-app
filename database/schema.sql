CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    birth TEXT NOT NULL DEFAULT '',
    notifications INTEGER NOT NULL DEFAULT 1
);

CREATE UNIQUE INDEX IF NOT EXISTS users_phone_unique
    ON users(phone)
    WHERE phone <> '';

CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS sessions_user_index
    ON sessions(user_id);

CREATE TABLE IF NOT EXISTS doctors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    gender TEXT NOT NULL,
    rating REAL NOT NULL,
    experience INTEGER NOT NULL,
    price INTEGER NOT NULL,
    photo TEXT NOT NULL,
    bio TEXT NOT NULL
);

INSERT INTO doctors (id, name, specialty, gender, rating, experience, price, photo, bio)
VALUES
    ('olivia', 'Dr. Olivia Turner, M.D.', 'Dermato-Endocrinology', 'Female', 5.0, 20, 100, 'olivia.webp', 'Fictional demo profile.'),
    ('alex', 'Dr. Alexander Bennett, Ph.D.', 'Dermato-Genetics', 'Male', 4.5, 15, 90, 'alex.webp', 'Fictional demo profile.'),
    ('sophia', 'Dr. Sophia Martinez, Ph.D.', 'Cosmetic Bioengineering', 'Female', 5.0, 12, 110, 'sophia.webp', 'Fictional demo profile.'),
    ('michael', 'Dr. Michael Davidson, M.D.', 'Solar Dermatology', 'Male', 4.8, 18, 95, 'michael.webp', 'Fictional demo profile.')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS favorites (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doctor_id TEXT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, doctor_id)
);

CREATE TABLE IF NOT EXISTS favorite_services (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_id TEXT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, service_id)
);

CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doctor_id TEXT NOT NULL REFERENCES doctors(id),
    appointment_date TEXT NOT NULL,
    appointment_time TEXT NOT NULL,
    booking_for TEXT NOT NULL CHECK (booking_for IN ('self', 'another')),
    patient_name TEXT NOT NULL,
    age INTEGER CHECK (age BETWEEN 0 AND 120),
    gender TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'upcoming'
        CHECK (status IN ('upcoming', 'completed', 'cancelled')),
    created_at BIGINT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS appointments_active_slot_unique
    ON appointments(doctor_id, appointment_date, appointment_time)
    WHERE status = 'upcoming';

CREATE INDEX IF NOT EXISTS appointments_user_index
    ON appointments(user_id, appointment_date);

CREATE TABLE IF NOT EXISTS reviews (
    appointment_id TEXT PRIMARY KEY REFERENCES appointments(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL DEFAULT '' CHECK (length(comment) <= 500),
    created_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doctor_id TEXT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    sender TEXT NOT NULL CHECK (sender IN ('user', 'demo')),
    body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 500),
    created_at BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS messages_conversation_index
    ON messages(user_id, doctor_id, created_at);

CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('booking', 'cancellation', 'message')),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    target_id TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1))
);

CREATE INDEX IF NOT EXISTS notifications_user_created_index
    ON notifications(user_id, created_at);

CREATE TABLE IF NOT EXISTS demo_payments (
    id TEXT PRIMARY KEY,
    appointment_id TEXT NOT NULL UNIQUE REFERENCES appointments(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL CHECK (amount >= 0),
    created_at BIGINT NOT NULL
);
