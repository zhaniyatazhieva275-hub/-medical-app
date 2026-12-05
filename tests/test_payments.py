
import os
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from fastapi.testclient import TestClient
os.environ['MEDICAL_DEMO'] = '1'
from backend.main import app


class DemoPaymentTest(unittest.TestCase):
    def test_demo_payments(self):
        with tempfile.TemporaryDirectory() as folder:
            os.environ['MEDICAL_DEMO_PATH'] = str(Path(folder) / 'payments.db')
            with TestClient(app) as first, TestClient(app) as second:
                self.assertEqual(first.get('/api/demo-payments').status_code, 401)
                for i, client in enumerate((first, second)):
                    self.assertEqual(client.post('/api/register', json={'name': 'Demo User', 'email': f'pay{i}@example.test', 'password': 'DemoPassword123!'}).status_code, 201)
                day = date.today() + timedelta(days=1)
                while day.weekday() == 6:
                    day += timedelta(days=1)
                slots = first.get(f'/api/doctors/olivia/availability?day={day}').json()['slots']
                payload = {'doctor_id': 'olivia', 'appointment_date': day.isoformat(), 'appointment_time': slots[0]['time'], 'booking_for': 'self', 'patient_name': 'Fictional Patient', 'age': 30, 'gender': 'Other', 'note': 'Demo only'}
                booking = first.post('/api/appointments', json=payload)
                self.assertEqual(booking.status_code, 201)
                appointment = booking.json()['id']
                endpoint = f'/api/demo-payments/{appointment}'
                self.assertEqual(second.post(endpoint).status_code, 404)
                self.assertEqual(second.get('/api/demo-payments').json(), [])
                first_payment = first.post(endpoint)
                self.assertEqual(first_payment.status_code, 200)
                self.assertEqual(first_payment.json()['amount'], 100)
                self.assertTrue(first_payment.json()['demo'])
                self.assertEqual(first.post(endpoint).json(), first_payment.json())
                self.assertTrue(first.get('/api/demo-payments').json()[0]['paid'])
                self.assertEqual(first.patch(f'/api/appointments/{appointment}/cancel').status_code, 200)
                other = first.post('/api/appointments', json=payload).json()['id']
                self.assertEqual(first.patch(f'/api/appointments/{other}/cancel').status_code, 200)
                self.assertEqual(first.post(f'/api/demo-payments/{other}').status_code, 409)

