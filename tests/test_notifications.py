import os
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from fastapi.testclient import TestClient

os.environ['MEDICAL_DEMO'] = '1'

from backend.main import app


class NotificationTest(unittest.TestCase):
    def test_events_read_status_and_isolation(self):
        with tempfile.TemporaryDirectory() as folder:
            os.environ['MEDICAL_DEMO_PATH'] = str(Path(folder) / 'notifications.db')
            with TestClient(app) as first, TestClient(app) as second:
                endpoint = '/api/notifications'
                self.assertEqual(first.get(endpoint).status_code, 401)
                self.assertEqual(first.patch(endpoint + '/read-all').status_code, 401)
                for number, client in enumerate((first, second), start=1):
                    response = client.post('/api/register', json={
                        'name': f'Demo User {number}',
                        'email': f'notification{number}@example.test',
                        'password': 'DemoPassword123!',
                    })
                    self.assertEqual(response.status_code, 201)
                empty = {'items': [], 'unread': 0}
                self.assertEqual(first.get(endpoint).json(), empty)
                day = date.today() + timedelta(days=1)
                while day.weekday() == 6:
                    day += timedelta(days=1)
                slots = first.get(f'/api/doctors/olivia/availability?day={day}').json()['slots']
                payload = {
                    'doctor_id': 'olivia',
                    'appointment_date': day.isoformat(),
                    'appointment_time': slots[0]['time'],
                    'booking_for': 'self',
                    'patient_name': 'Fictional Patient',
                    'age': 30,
                    'gender': 'Other',
                    'note': 'Demo only',
                }
                booking = first.post('/api/appointments', json=payload)
                self.assertEqual(booking.status_code, 201)
                appointment = booking.json()['id']
                self.assertEqual(first.post('/api/appointments', json=payload).status_code, 409)
                feed = first.get(endpoint).json()
                self.assertEqual(feed['unread'], 1)
                event = feed['items'][0]
                self.assertEqual(event['kind'], 'booking')
                self.assertEqual(event['target_id'], appointment)
                read_url = f"{endpoint}/{event['id']}/read"
                self.assertEqual(second.patch(read_url).status_code, 404)
                self.assertEqual(first.patch(read_url).status_code, 200)
                self.assertEqual(first.get(endpoint).json()['unread'], 0)
                self.assertEqual(first.patch(f'/api/appointments/{appointment}/cancel').status_code, 200)
                self.assertEqual(first.post('/api/messages/olivia', json={'body': 'Fictional test'}).status_code, 201)
                feed = first.get(endpoint).json()
                self.assertEqual(feed['unread'], 2)
                self.assertEqual({item['kind'] for item in feed['items']}, {'booking', 'cancellation', 'message'})
                self.assertEqual(second.get(endpoint).json(), empty)
                self.assertEqual(second.patch(endpoint + '/read-all').status_code, 200)
                self.assertEqual(first.get(endpoint).json()['unread'], 2)
                self.assertEqual(first.patch(endpoint + '/read-all').status_code, 200)
                self.assertEqual(first.get(endpoint).json()['unread'], 0)
                first.post('/api/logout')
                first.post('/api/login', json={
                    'identifier': 'notification1@example.test',
                    'password': 'DemoPassword123!',
                })
                feed = first.get(endpoint).json()
                self.assertEqual(len(feed['items']), 3)
                self.assertTrue(all(item['is_read'] for item in feed['items']))


if __name__ == '__main__':
    unittest.main()
