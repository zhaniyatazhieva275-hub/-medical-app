import os
import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

os.environ['MEDICAL_DEMO'] = '1'

from backend.main import app


class MessagesTest(unittest.TestCase):
    def test_message_validation_persistence_and_isolation(self):
        with tempfile.TemporaryDirectory() as folder:
            os.environ['MEDICAL_DEMO_PATH'] = str(Path(folder) / 'messages.db')
            endpoint = '/api/messages/olivia'
            with TestClient(app) as first, TestClient(app) as second:
                self.assertEqual(first.get(endpoint).status_code, 401)
                self.assertEqual(first.post(endpoint, json={'body': 'Test'}).status_code, 401)
                for number, client in enumerate((first, second), start=1):
                    response = client.post('/api/register', json={
                        'name': f'Demo User {number}',
                        'email': f'messages{number}@example.test',
                        'password': 'DemoPassword123!',
                    })
                    self.assertEqual(response.status_code, 201)

                self.assertEqual(first.get(endpoint).json(), [])
                self.assertEqual(first.post(endpoint, json={'body': '  '}).status_code, 400)
                self.assertEqual(first.post(endpoint, json={'body': 'x' * 501}).status_code, 422)
                self.assertEqual(first.get('/api/messages/missing').status_code, 404)
                self.assertEqual(first.post('/api/messages/missing', json={'body': 'Test'}).status_code, 404)

                response = first.post(endpoint, json={'body': 'Fictional test message'})
                self.assertEqual(response.status_code, 201)
                saved = response.json()
                self.assertEqual(len(saved), 2)
                self.assertEqual(saved[0]['sender'], 'user')
                self.assertEqual(saved[0]['body'], 'Fictional test message')
                self.assertEqual(saved[1]['sender'], 'demo')
                self.assertIn('Automated demo reply', saved[1]['body'])
                self.assertEqual(first.get(endpoint).json(), saved)
                self.assertEqual(second.get(endpoint).json(), [])
                self.assertEqual(first.get('/api/messages/alex').json(), [])

                first.cookies.clear()
                self.assertEqual(first.get(endpoint).status_code, 401)
                response = first.post('/api/login', json={
                    'identifier': 'messages1@example.test',
                    'password': 'DemoPassword123!',
                })
                self.assertEqual(response.status_code, 200)
                self.assertEqual(first.get(endpoint).json(), saved)


if __name__ == '__main__':
    unittest.main()
