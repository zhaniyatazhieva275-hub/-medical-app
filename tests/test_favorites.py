import os
import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

# Use an isolated test database, never the user's PostgreSQL data.
os.environ['MEDICAL_DEMO'] = '1'

from backend.main import app


class FavoritesTest(unittest.TestCase):
    def test_favorites_flow(self):
        with tempfile.TemporaryDirectory() as folder:
            os.environ['MEDICAL_DEMO_PATH'] = str(Path(folder) / 'favorites-test.db')
            with TestClient(app) as first, TestClient(app) as second:
                self.assertEqual(first.get('/api/favorites').status_code, 401)
                for number, client in enumerate((first, second), start=1):
                    response = client.post('/api/register', json={
                        'name': f'Demo {number}',
                        'email': f'demo{number}@example.test',
                        'password': 'DemoPassword123!',
                    })
                    self.assertEqual(response.status_code, 201)
                self.assertEqual(first.get('/api/favorites').json(), {
                    'doctors': [], 'services': [],
                })
                for _ in range(2):
                    response = first.put('/api/favorites/doctors/olivia', json={'saved': True})
                    self.assertEqual(response.status_code, 200)
                self.assertEqual(first.put('/api/favorites/services/alex', json={'saved': True}).status_code, 200)
                self.assertEqual(first.get('/api/favorites').json(), {
                    'doctors': ['olivia'], 'services': ['alex'],
                })
                self.assertEqual(second.get('/api/favorites').json(), {
                    'doctors': [], 'services': [],
                })
                self.assertEqual(first.put('/api/favorites/doctors/unknown', json={'saved': True}).status_code, 404)
                self.assertEqual(first.put('/api/favorites/unknown/olivia', json={'saved': True}).status_code, 404)
                first.post('/api/logout')
                self.assertEqual(first.put('/api/favorites/doctors/olivia', json={'saved': False}).status_code, 401)
                first.post('/api/login', json={'identifier': 'demo1@example.test', 'password': 'DemoPassword123!'})
                self.assertEqual(first.get('/api/favorites').json()['doctors'], ['olivia'])
                self.assertEqual(first.put('/api/favorites/doctors/olivia', json={'saved': False}).status_code, 200)
                self.assertEqual(first.put('/api/favorites/services/alex', json={'saved': False}).status_code, 200)
                self.assertEqual(first.get('/api/favorites').json(), {'doctors': [], 'services': []})


if __name__ == '__main__':
    unittest.main()
