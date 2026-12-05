
import os
import tempfile
import unittest
from pathlib import Path
from fastapi.testclient import TestClient
os.environ['MEDICAL_DEMO'] = '1'
from backend.main import app


class ProfileTest(unittest.TestCase):
    def test_profile_update(self):
        with tempfile.TemporaryDirectory() as folder:
            os.environ['MEDICAL_DEMO_PATH'] = str(Path(folder) / 'profile.db')
            with TestClient(app) as first, TestClient(app) as second:
                data = {'name': 'Fictional User', 'email': 'old@example.test', 'phone': '+12025550100', 'birth': '2000-01-01'}
                self.assertEqual(first.patch('/api/me', json=data).status_code, 401)
                for client, email in ((first, 'old@example.test'), (second, 'other@example.test')):
                    self.assertEqual(client.post('/api/register', json={'name': 'Demo User', 'email': email, 'password': 'DemoPassword123!'}).status_code, 201)
                self.assertEqual(first.patch('/api/me', json={**data, 'email': 'other@example.test'}).status_code, 409)
                self.assertEqual(first.patch('/api/me', json={**data, 'birth': '2999-01-01'}).status_code, 400)
                updated = {**data, 'email': 'new@example.test'}
                self.assertEqual(first.patch('/api/me', json=updated).status_code, 200)
                self.assertEqual(first.get('/api/me').json()['name'], data['name'])
                self.assertEqual(second.get('/api/me').json()['email'], 'other@example.test')
                first.post('/api/logout')
                self.assertEqual(first.post('/api/login', json={'identifier': 'new@example.test', 'password': 'DemoPassword123!'}).status_code, 200)

