import os
import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

# Explicit test adapter. The normal application uses PostgreSQL.
TEMP = tempfile.TemporaryDirectory()
os.environ['MEDICAL_DEMO'] = '1'
os.environ['MEDICAL_DEMO_PATH'] = str(Path(TEMP.name) / 'auth-test.db')

from backend.main import app
from backend.database import db


class AuthTest(unittest.TestCase):
    def test_auth_flow(self):
        os.environ['MEDICAL_DEMO_PATH'] = str(Path(TEMP.name) / 'auth-test.db')
        credentials = {
            'name': 'Demo Patient',
            'email': 'patient@example.test',
            'password': 'DemoPassword123!',
            'phone': '+1 202 555 0100',
            'birth': '2000-01-01',
        }
        with TestClient(app) as client:
            self.assertEqual(client.get('/api/health').status_code, 200)
            self.assertEqual(client.get('/').status_code, 200)
            self.assertEqual(client.get('/api/me').status_code, 401)
            response = client.post('/api/register', json=credentials)
            self.assertEqual(response.status_code, 201)
            self.assertIn('httponly', response.headers['set-cookie'].lower())
            self.assertEqual(client.get('/api/me').json()['email'], credentials['email'])
            self.assertNotIn('password_hash', client.get('/api/me').json())
            self.assertEqual(client.post('/api/register', json=credentials).status_code, 409)
            with db() as connection:
                stored = connection.execute('SELECT password_hash FROM users').fetchone()
                self.assertNotEqual(stored['password_hash'], credentials['password'])
            self.assertEqual(client.post('/api/logout').status_code, 200)
            self.assertEqual(client.get('/api/me').status_code, 401)
            self.assertEqual(client.post('/api/login', json={
                'identifier': credentials['email'], 'password': 'incorrect',
            }).status_code, 401)
            self.assertEqual(client.post('/api/login', json={
                'identifier': credentials['email'], 'password': credentials['password'],
            }).status_code, 200)
            client.post('/api/logout')
            self.assertEqual(client.post('/api/login', json={
                'identifier': credentials['phone'], 'password': credentials['password'],
            }).status_code, 200)
            self.assertEqual(client.get('/api/me').json()['name'], credentials['name'])


if __name__ == '__main__':
    unittest.main()
