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
