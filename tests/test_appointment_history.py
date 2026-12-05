import os
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from fastapi.testclient import TestClient

os.environ['MEDICAL_DEMO'] = '1'

from backend.main import app
from backend.database import db


class AppointmentHistoryTest(unittest.TestCase):
    def test_history_status_and_privacy(self):
        with tempfile.TemporaryDirectory() as folder:
            os.environ['MEDICAL_DEMO_PATH'] = str(Path(folder) / 'history.db')
            with TestClient(app) as first, TestClient(app) as second:
                self.assertEqual(first.get('/api/appointments').status_code, 401)
                for number, client in enumerate((first, second), start=1):
                    result = client.post('/api/register', json={
                        'name': f'Demo User {number}',
                        'email': f'history{number}@example.test',
                        'password': 'DemoPassword123!',
                    })
                    self.assertEqual(result.status_code, 201)

                day = date.today() + timedelta(days=1)
                while day.weekday() == 6:
                    day += timedelta(days=1)
                identifiers = []
                for slot in ('09:00', '09:30', '10:00'):
                    result = first.post('/api/appointments', json={
                        'doctor_id': 'olivia',
                        'appointment_date': day.isoformat(),
                        'appointment_time': slot,
                        'patient_name': 'Fictional Patient',
                        'booking_for': 'self',
                    })
                    self.assertEqual(result.status_code, 201)
                    identifiers.append(result.json()['id'])

                past, upcoming, cancelled = identifiers
                self.assertEqual(first.patch(
                    f'/api/appointments/{cancelled}/cancel'
                ).status_code, 200)
                # Simulate the passage of time without waiting for a real booking.
                with db() as connection:
                    connection.execute(
                        'UPDATE appointments SET appointment_date = ? WHERE id = ?',
                        ((date.today() - timedelta(days=1)).isoformat(), past),
                    )
                rows = first.get('/api/appointments').json()
                self.assertEqual({row['id']: row['status'] for row in rows}, {
                    past: 'completed',
                    upcoming: 'upcoming',
                    cancelled: 'cancelled',
                })
                self.assertEqual(first.get(f'/api/appointments/{past}').json()['status'], 'completed')
                self.assertEqual(first.patch(f'/api/appointments/{past}/cancel').status_code, 409)
                self.assertEqual(second.get('/api/appointments').json(), [])
                self.assertEqual(second.get(f'/api/appointments/{past}').status_code, 404)
                with db() as connection:
                    row = connection.execute(
                        'SELECT status FROM appointments WHERE id = ?', (past,)
                    ).fetchone()
                    self.assertEqual(row['status'], 'completed')


if __name__ == '__main__':
    unittest.main()
