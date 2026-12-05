import os
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from fastapi.testclient import TestClient

os.environ['MEDICAL_DEMO'] = '1'

from backend.main import app
from backend.database import db


class AppointmentDetailsTest(unittest.TestCase):
    def test_details_and_cancellation(self):
        with tempfile.TemporaryDirectory() as folder:
            os.environ['MEDICAL_DEMO_PATH'] = str(Path(folder) / 'details.db')
            with TestClient(app) as owner, TestClient(app) as other:
                self.assertEqual(owner.get('/api/appointments/unknown').status_code, 401)
                self.assertEqual(owner.patch('/api/appointments/unknown/cancel').status_code, 401)

                for index, client in enumerate((owner, other), start=1):
                    result = client.post('/api/register', json={
                        'name': f'Demo Patient {index}',
                        'email': f'details{index}@example.test',
                        'password': 'DemoPassword123!',
                    })
                    self.assertEqual(result.status_code, 201)

                day = date.today() + timedelta(days=1)
                while day.weekday() == 6:
                    day += timedelta(days=1)
                payload = {
                    'doctor_id': 'olivia',
                    'appointment_date': day.isoformat(),
                    'appointment_time': '09:00',
                    'booking_for': 'another',
                    'patient_name': 'Fictional Patient',
                    'age': 30,
                    'gender': 'Other',
                    'note': 'Demo note',
                }
                result = owner.post('/api/appointments', json=payload)
                self.assertEqual(result.status_code, 201)
                identifier = result.json()['id']
                path = f'/api/appointments/{identifier}'
                response = owner.get(path)
                self.assertEqual(response.status_code, 200)
                for field, value in payload.items():
                    self.assertEqual(response.json()[field], value)
                self.assertEqual(response.json()['status'], 'upcoming')
                self.assertEqual(other.get(path).status_code, 404)
                self.assertEqual(other.patch(path + '/cancel').status_code, 404)
                self.assertEqual(owner.get('/api/appointments/missing').status_code, 404)

                result = owner.patch(path + '/cancel')
                self.assertEqual(result.status_code, 200)
                self.assertEqual(result.json()['status'], 'cancelled')
                self.assertEqual(owner.get(path).json()['status'], 'cancelled')
                self.assertEqual(owner.patch(path + '/cancel').status_code, 409)
                self.assertEqual(owner.get('/api/appointments').json()[0]['id'], identifier)

                availability = other.get(
                    f'/api/doctors/olivia/availability?day={day.isoformat()}'
                ).json()['slots']
                self.assertTrue(availability[0]['available'])
                result = other.post('/api/appointments', json=payload)
                self.assertEqual(result.status_code, 201)
                new_identifier = result.json()['id']
                self.assertNotEqual(new_identifier, identifier)
                with db() as connection:
                    connection.execute(
                        "UPDATE appointments SET status = 'completed' WHERE id = ?",
                        (new_identifier,),
                    )
                self.assertEqual(other.patch(
                    f'/api/appointments/{new_identifier}/cancel'
                ).status_code, 409)
                owner.post('/api/logout')
                self.assertEqual(owner.get(path).status_code, 401)


if __name__ == '__main__':
    unittest.main()
