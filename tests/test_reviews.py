import os
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from fastapi.testclient import TestClient

os.environ['MEDICAL_DEMO'] = '1'

from backend.database import db
from backend.main import app


class ReviewTest(unittest.TestCase):
    def test_review_access_validation_and_persistence(self):
        with tempfile.TemporaryDirectory() as folder:
            os.environ['MEDICAL_DEMO_PATH'] = str(Path(folder) / 'reviews.db')
            with TestClient(app) as first, TestClient(app) as second:
                for number, client in enumerate((first, second), start=1):
                    response = client.post('/api/register', json={
                        'name': f'Demo User {number}',
                        'email': f'reviews{number}@example.test',
                        'password': 'DemoPassword123!',
                    })
                    self.assertEqual(response.status_code, 201)

                day = date.today() + timedelta(days=1)
                while day.weekday() == 6:
                    day += timedelta(days=1)

                appointments = []
                for slot in ('09:00', '09:30', '10:00'):
                    response = first.post('/api/appointments', json={
                        'doctor_id': 'olivia',
                        'appointment_date': day.isoformat(),
                        'appointment_time': slot,
                        'patient_name': 'Fictional Patient',
                    })
                    self.assertEqual(response.status_code, 201)
                    appointments.append(response.json()['id'])

                completed, upcoming, cancelled = appointments
                self.assertEqual(first.patch(
                    f'/api/appointments/{cancelled}/cancel'
                ).status_code, 200)
                with db() as connection:
                    connection.execute(
                        'UPDATE appointments SET appointment_date = ? WHERE id = ?',
                        ((date.today() - timedelta(days=1)).isoformat(), completed),
                    )

                endpoint = f'/api/appointments/{completed}/review'
                review = {'rating': 4, 'comment': 'Easy demo scheduling.'}
                self.assertEqual(second.get(endpoint).status_code, 404)
                self.assertEqual(second.post(endpoint, json=review).status_code, 404)
                self.assertIsNone(first.get(endpoint).json())
                for appointment in (upcoming, cancelled):
                    response = first.post(
                        f'/api/appointments/{appointment}/review', json=review
                    )
                    self.assertEqual(response.status_code, 409)

                for invalid in (0, 6, 2.5, '4', True):
                    self.assertEqual(first.post(endpoint, json={
                        'rating': invalid, 'comment': '',
                    }).status_code, 422)
                self.assertEqual(first.post(endpoint, json={
                    'rating': 4, 'comment': 'x' * 501,
                }).status_code, 422)

                response = first.post(endpoint, json=review)
                self.assertEqual(response.status_code, 201)
                self.assertEqual(response.json()['rating'], 4)
                self.assertEqual(response.json()['comment'], review['comment'])
                self.assertEqual(first.post(endpoint, json=review).status_code, 409)
                self.assertEqual(first.get(endpoint).json(), response.json())
                with db() as connection:
                    result = connection.execute(
                        'SELECT COUNT(*) AS count FROM reviews'
                    ).fetchone()
                    self.assertEqual(result['count'], 1)

                first.cookies.clear()
                self.assertEqual(first.get(endpoint).status_code, 401)
                self.assertEqual(first.post('/api/login', json={
                    'identifier': 'reviews1@example.test',
                    'password': 'DemoPassword123!',
                }).status_code, 200)
                self.assertEqual(first.get(endpoint).json()['rating'], 4)


if __name__ == '__main__':
    unittest.main()
