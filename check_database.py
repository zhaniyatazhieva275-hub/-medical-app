from backend.database import DEMO, db, init_db


def main():
    try:
        init_db()
        with db() as connection:
            print('Connection OK:', 'demo SQLite' if DEMO else 'PostgreSQL')
            for table in ('users', 'sessions', 'doctors', 'favorites', 'favorite_services', 'appointments', 'reviews', 'messages', 'notifications', 'demo_payments'):
                result = connection.execute(
                    'SELECT COUNT(*) AS count FROM ' + table
                ).fetchone()
                print(table, result['count'])
    except Exception as error:
        print('Database connection failed:', error)
        raise SystemExit(1)


if __name__ == '__main__':
    main()
