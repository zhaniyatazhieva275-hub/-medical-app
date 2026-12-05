import os
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from fastapi.testclient import TestClient

os.environ['MEDICAL_DEMO'] = '1'

from backend.main import app


class AppointmentTest(unittest.TestCase):
    def test_booking_and_isolation(self):
        with tempfile.TemporaryDirectory() as folder:
            os.environ['MEDICAL_DEMO_PATH'] = str(Path(folder) / 'booking.db')
            with TestClient(app) as first, TestClient(app) as second:
                self.assertEqual(first.get('/api/appointments').status_code, 401)
                for index, client in enumerate((first, second), start=1):
                    response = client.post('/api/register', json={
                        'name': f'Demo Patient {index}',
                        'email': f'patient{index}@example.test',
                        'password': 'DemoPassword123!',
                    })
                    self.assertEqual(response.status_code, 201)

                day = date.today() + timedelta(days=1)
                while day.weekday() == 6:
                    day += timedelta(days=1)
                path = f'/api/doctors/olivia/availability?day={day.isoformat()}'
                slots = first.get(path).json()['slots']
                self.assertTrue(slots[0]['available'])
                payload = {
                    'doctor_id': 'olivia',
                    'appointment_date': day.isoformat(),
                    'appointment_time': slots[0]['time'],
                    'patient_name': 'Demo Patient',
                    'booking_for': 'self',
                    'age': 30,
                    'gender': 'Other',
                    'note': 'Fictional demonstration',
                }
                response = first.post('/api/appointments', json=payload)
                self.assertEqual(response.status_code, 201)
                appointment_id = response.json()['id']
                self.assertFalse(second.get(path).json()['slots'][0]['available'])
                self.assertEqual(second.post('/api/appointments', json=payload).status_code, 409)
                self.assertEqual(first.post('/api/appointments', json=payload).status_code, 409)
                self.assertEqual(first.get('/api/appointments').json()[0]['id'], appointment_id)
                self.assertEqual(second.get('/api/appointments').json(), [])
                self.assertEqual(second.post('/api/appointments', json={
                    **payload, 'doctor_id': 'alex',
                }).status_code, 201)
                self.assertEqual(first.post('/api/appointments', json={
                    **payload, 'appointment_time': '23:00',
                }).status_code, 400)
                self.assertEqual(first.post('/api/appointments', json={
                    **payload, 'appointment_date': (date.today() - timedelta(days=1)).isoformat(),
                }).status_code, 400)
                self.assertEqual(first.post('/api/appointments', json={
                    **payload, 'doctor_id': 'unknown',
                }).status_code, 404)
                sunday = day
                while sunday.weekday() != 6:
                    sunday += timedelta(days=1)
                self.assertFalse(any(slot['available'] for slot in first.get(
                    f'/api/doctors/olivia/availability?day={sunday.isoformat()}'
                ).json()['slots']))
                self.assertEqual(first.post('/api/appointments', json={
                    **payload, 'appointment_date': sunday.isoformat(),
                }).status_code, 400)
                first.post('/api/logout')
                self.assertEqual(first.get('/api/appointments').status_code, 401)
                first.post('/api/login', json={
                    'identifier': 'patient1@example.test',
                    'password': 'DemoPassword123!',
                })
                self.assertEqual(first.get('/api/appointments').json()[0]['id'], appointment_id)


if __name__ == '__main__':
    unittest.main()
