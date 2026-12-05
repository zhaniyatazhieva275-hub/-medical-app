import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / '.env')

DEMO = os.getenv('MEDICAL_DEMO') == '1'


class DB:
    def __init__(self, connection):
        self.connection = connection

    def execute(self, sql, params=()):
        if not DEMO:
            sql = sql.replace('?', '%s')
        return self.connection.execute(sql, params)


@contextmanager
def db():
    if DEMO:
        connection = sqlite3.connect(
            os.getenv('MEDICAL_DEMO_PATH', str(ROOT / 'demo.db')),
            timeout=10,
        )
        connection.row_factory = sqlite3.Row
        connection.execute('PRAGMA foreign_keys=ON')
    else:
        import psycopg
        from psycopg.rows import dict_row

        password = os.getenv('DB_PASSWORD', '')
        if not password:
            raise RuntimeError('Set DB_PASSWORD in the project .env file.')

        connection = psycopg.connect(
            host=os.getenv('DB_HOST', '127.0.0.1'),
            port=int(os.getenv('DB_PORT', '5432')),
            dbname=os.getenv('DB_NAME', 'medical_app'),
            user=os.getenv('DB_USER', 'postgres'),
            password=password,
            row_factory=dict_row,
            connect_timeout=5,
        )

    try:
        yield DB(connection)
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def init_db():
    schema = (ROOT / 'database' / 'schema.sql').read_text(encoding='utf-8')
    with db() as connection:
        for statement in schema.split(';'):
            if statement.strip():
                connection.execute(statement)
