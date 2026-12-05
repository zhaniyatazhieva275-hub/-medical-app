
import os
import tempfile
import unittest
from pathlib import Path
from fastapi.testclient import TestClient
os.environ['MEDICAL_DEMO'] = '1'
from backend.main import app


class SettingsTest(unittest.TestCase):
    def test_settings(self):
        with tempfile.TemporaryDirectory() as folder:
            os.environ['MEDICAL_DEMO_PATH'] = str(Path(folder) / 'settings.db')
            with TestClient(app) as first, TestClient(app) as second:
                credentials = {'name': 'Demo User', 'email': 'settings@example.test', 'password': 'DemoPassword123!'}
                self.assertEqual(first.patch('/api/settings/notifications', json={'enabled': False}).status_code, 401)
                self.assertEqual(first.post('/api/register', json=credentials).status_code, 201)
                self.assertEqual(second.post('/api/login', json={'identifier': credentials['email'], 'password': credentials['password']}).status_code, 200)
                self.assertEqual(first.patch('/api/settings/notifications', json={'enabled': False}).status_code, 200)
                self.assertEqual(first.get('/api/me').json()['notifications'], 0)
                self.assertEqual(first.post('/api/messages/olivia', json={'body': 'Demo'}).status_code, 201)
                self.assertEqual(first.get('/api/notifications').json()['unread'], 0)
                self.assertEqual(first.patch('/api/settings/notifications', json={'enabled': True}).status_code, 200)
                self.assertEqual(first.post('/api/messages/olivia', json={'body': 'Demo again'}).status_code, 201)
                self.assertEqual(first.get('/api/notifications').json()['unread'], 1)
                change = {'current_password': credentials['password'], 'new_password': 'AnotherDemo123!'}
                self.assertEqual(first.post('/api/settings/password', json={**change, 'current_password': 'wrong'}).status_code, 403)
                self.assertEqual(first.post('/api/settings/password', json=change).status_code, 200)
                self.assertEqual(second.get('/api/me').status_code, 401)
                self.assertEqual(first.get('/api/me').status_code, 200)
                self.assertEqual(second.post('/api/login', json={'identifier': credentials['email'], 'password': credentials['password']}).status_code, 401)
                self.assertEqual(first.post('/api/settings/delete-account', json={'password': 'wrong', 'confirmation': 'DELETE'}).status_code, 403)
                self.assertEqual(first.post('/api/settings/delete-account', json={'password': change['new_password'], 'confirmation': 'DELETE'}).status_code, 200)
                self.assertEqual(first.get('/api/me').status_code, 401)
                self.assertEqual(second.post('/api/login', json={'identifier': credentials['email'], 'password': change['new_password']}).status_code, 401)

