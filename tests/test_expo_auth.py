import os
import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

TEMP = tempfile.TemporaryDirectory()
os.environ['MEDICAL_DEMO'] = '1'
os.environ['MEDICAL_DEMO_PATH'] = str(Path(TEMP.name) / 'expo-test.db')

from backend.main import app


class ExpoAuthTest(unittest.TestCase):
    def test_native_token_login_and_logout(self):
        os.environ['MEDICAL_DEMO_PATH'] = str(Path(TEMP.name) / 'expo-test.db')
        with TestClient(app) as client:
            response = client.post('/api/register', headers={'X-Medical-Client': 'expo'}, json={
                'name': 'Expo Demo', 'email': 'expo@example.test', 'password': 'DemoPassword123!',
            })
            self.assertEqual(response.status_code, 201)
            token = response.json()['token']
            client.cookies.clear()
            auth = {'Authorization': f'Bearer {token}'}
            self.assertEqual(client.get('/api/me').status_code, 401)
            self.assertEqual(client.get('/api/me', headers=auth).json()['name'], 'Expo Demo')
            self.assertEqual(client.put('/api/favorites/doctors/olivia', headers=auth, json={'saved': True}).status_code, 200)
            self.assertIn('olivia', client.get('/api/favorites', headers=auth).json()['doctors'])
            self.assertEqual(client.post('/api/settings/password', headers=auth, json={
                'current_password': 'DemoPassword123!', 'new_password': 'NewDemoPassword123!',
            }).status_code, 200)
            self.assertEqual(client.get('/api/me', headers=auth).status_code, 200)
            self.assertEqual(client.post('/api/logout', headers=auth).status_code, 200)
            self.assertEqual(client.get('/api/me', headers=auth).status_code, 401)
            response = client.post('/api/login', headers={'X-Medical-Client': 'expo'}, json={
                'identifier': 'expo@example.test', 'password': 'NewDemoPassword123!',
            })
            self.assertEqual(response.status_code, 200)
            token2 = response.json()['token']
            self.assertNotEqual(token, token2)
            client.cookies.clear()
            self.assertEqual(client.get('/api/appointments', headers={'Authorization': f'Bearer {token2}'}).status_code, 200)
            self.assertEqual(client.get('/api/messages/olivia', headers={'Authorization': f'Bearer {token2}'}).status_code, 200)

    def test_local_web_cors(self):
        os.environ['MEDICAL_DEMO_PATH'] = str(Path(TEMP.name) / 'expo-test.db')
        with TestClient(app) as client:
            response = client.options('/api/me', headers={
                'Origin': 'http://localhost:8081', 'Access-Control-Request-Method': 'GET',
                'Access-Control-Request-Headers': 'authorization,x-medical-client',
            })
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.headers['access-control-allow-origin'], 'http://localhost:8081')
