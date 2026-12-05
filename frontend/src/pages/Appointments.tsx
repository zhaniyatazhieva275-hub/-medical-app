import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, dateKey, offsetDate, useResource, type Appointment, type AppointmentDetail, type Slot, type Review } from '../api';
import { homeDoctors } from '../data';
import { Screen, Status, DemoNotice, useAction, formValues } from '../components';
function AppointmentDoctor({ item }: {
    item: Appointment;
}) {
    const doctor = homeDoctors.find(d => d.id === item.doctor_id);
    return <div className="history-doctor">
        {doctor && <img src={`/assets/${doctor.avatar}`} alt="Fictional doctor avatar"/>}
        <div className="history-doctor-copy">
            <h2>{item.doctor_name}</h2>
            <p>{item.specialty}</p>
            <span className="history-rating">{doctor && `★ ${doctor.rating} · ${doctor.gender}`}</span>
        </div>
    </div>;
}
export function Schedule() {
    const params = useParams();
    const navigate = useNavigate();
    const [doctorId, setDoctorId] = useState(homeDoctors.some(d => d.id === params.id) ? params.id! : homeDoctors[0].id);
    const [day, setDay] = useState(params.day && params.day >= dateKey() && params.day <= dateKey(offsetDate(90)) ? params.day : dateKey());
    const [slot, setSlot] = useState('');
    const action = useAction();
    const doctor = homeDoctors.find(d => d.id === doctorId)!;
    const availability = useResource<{
        day: string;
        slots: Slot[];
    }>(`/api/doctors/${doctorId}/availability?day=${encodeURIComponent(day)}`);
    function selectDay(value: string) { setDay(value); setSlot(''); }
    const selected = availability.data?.slots.some(s => s.time === slot && s.available);
    return <Screen title="Schedule" back={`/doctor/${doctorId}`} kind="booking-screen">
        <DemoNotice />
        <section className="booking-doctor">
            <img src={`/assets/${doctor.avatar}`} alt="Doctor avatar"/>
            <div>
                <strong>{doctor.name}</strong>
                <p>{doctor.specialty}</p>
                <span>★ {doctor.rating}</span>
            </div>
        </section>
        <form className="booking-form" onSubmit={event => { const data = formValues(event); void action.run(async () => { const result = await api<{
        id: string;
    }>('/api/appointments', 'POST', { ...data, doctor_id: doctorId, appointment_date: day, appointment_time: slot, age: data.age ? Number(data.age) : null }); navigate(`/appointment/${result.id}`); }); }}>
            <label className="booking-label">Choose doctor<select value={doctorId} onChange={e => { setDoctorId(e.target.value); setSlot(''); }}>{homeDoctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
            <section className="booking-calendar">
                <label className="booking-label">Appointment date<input type="date" required min={dateKey()} max={dateKey(offsetDate(90))} value={day} onChange={e => selectDay(e.target.value)}/></label>
                <div className="home-days">{Array.from({ length: 7 }, (_, i) => offsetDate(i)).map(d => <button type="button" key={dateKey(d)} className={`home-day ${day === dateKey(d) ? 'selected' : ''}`} onClick={() => selectDay(dateKey(d))}>
                        <strong>{d.getDate()}</strong>
                        <span>{d.toLocaleDateString('en', { weekday: 'short' })}</span>
                    </button>)}</div>
            </section>
            <section className="booking-section">
                <h2>Available Time</h2>
                <p className="booking-hint">30-minute demo slots · Monday–Saturday</p>
                <div className="booking-slots">{availability.data?.slots.map(s => <button key={s.time} type="button" className="booking-slot" disabled={!s.available} aria-pressed={slot === s.time} onClick={() => setSlot(s.time)}>{s.time}</button>)}</div>
                <Status message={availability.loading ? 'Loading slots…' : availability.error}/>
            </section>
            <section className="booking-section">
                <h2>Patient Details</h2>
                <div className="booking-choice">
                    <label><input type="radio" name="booking_for" value="self" defaultChecked/> Yourself</label>
                    <label><input type="radio" name="booking_for" value="another"/> Another Person</label>
                </div>
                <label className="booking-label">Fictional patient name<input name="patient_name" required minLength={2} maxLength={100}/></label>
                <label className="booking-label">Example age (optional)<input name="age" type="number" min={0} max={120}/></label>
                <label className="booking-label">Gender (optional)<select name="gender">
                        <option value="">Not specified</option>
                        {['Male', 'Female', 'Other'].map(g => <option key={g}>{g}</option>)}
                    </select></label>
                <label className="booking-label">Demo note (optional)<textarea name="note" maxLength={300}/></label>
            </section>
            <Status message={action.message}/>
            <button className="primary-button booking-submit" disabled={action.busy || !selected}>Confirm Appointment</button>
        </form>
    </Screen>;
}
export function AppointmentDetails() {
    const { id } = useParams();
    const endpoint = `/api/appointments/${id}`;
    const resource = useResource<AppointmentDetail>(endpoint);
    const action = useAction();
    const [confirm, setConfirm] = useState(false);
    const a = resource.data;
    return <Screen title="Your Appointment" back="/appointments" kind="appointment-detail-screen">
        {a ? <section className="account-copy">
            <article className="history-card">
                <AppointmentDoctor item={a}/>
                <div className="history-meta">
                    <span>{a.appointment_date}</span>
                    <span>{a.appointment_time} · 30 min</span>
                </div>
                <p>Status: <strong>{a.status}</strong></p>
            </article>
            <h2>Patient Details</h2>
            <p>{a.patient_name} · {a.booking_for === 'self' ? 'Yourself' : 'Another Person'}</p>
            <p>Age: {a.age ?? 'Not specified'} · Gender: {a.gender || 'Not specified'}</p>
            <h2>Note</h2>
            <p>{a.note || 'No note'}</p>
            {a.status === 'upcoming' && <div className="react-actions">
                <Link className="primary-button" to={`/payment/${a.id}`}>Demo Payment</Link>
                {confirm ? <>
                    <p>Cancel this demo appointment?</p>
                    <button className="primary-button" disabled={action.busy} onClick={() => void action.run(async () => { await api(`${endpoint}/cancel`, 'PATCH'); setConfirm(false); resource.refresh(); })}>Confirm Cancellation</button>
                    <button className="secondary-button" onClick={() => setConfirm(false)}>Keep Appointment</button>
                </> : <button className="secondary-button" onClick={() => setConfirm(true)}>Cancel Appointment</button>}
            </div>}
            {a.status === 'completed' && <Link className="primary-button" to={`/review/${a.id}`}>Review</Link>}
            {a.status !== 'upcoming' && <Link className="secondary-button" to={`/schedule/${a.doctor_id}`}>Re-Book</Link>}
        </section> : <Status message={resource.loading ? 'Loading appointment…' : resource.error}/>}
        <Status message={action.message}/>
    </Screen>;
}
export function Appointments() {
    const { status } = useParams();
    const [tab, setTab] = useState<Appointment['status']>(status === 'completed' || status === 'cancelled' ? status : 'upcoming');
    const resource = useResource<Appointment[]>('/api/appointments');
    const items = (resource.data || []).filter(a => a.status === tab).sort((a, b) => `${a.appointment_date} ${a.appointment_time}`.localeCompare(`${b.appointment_date} ${b.appointment_time}`) * (tab === 'upcoming' ? 1 : -1));
    return <Screen title="All Appointments">
        <div className="favorite-tabs">{(['completed', 'upcoming', 'cancelled'] as const).map(t => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t === 'completed' ? 'Complete' : t === 'upcoming' ? 'Upcoming' : 'Cancelled'}</button>)}</div>
        <section className="history-list">{items.map(a => <article key={a.id} className="history-card">
                <AppointmentDoctor item={a}/>
                <div className="history-meta">
                    <span>{a.appointment_date}</span>
                    <span>{a.appointment_time} · 30 min</span>
                </div>
                <div className="history-card-actions">
                    <Link className="primary-button history-details" to={`/appointment/${a.id}`}>Details</Link>
                    {tab !== 'upcoming' && <Link className="secondary-button history-rebook" to={`/schedule/${a.doctor_id}`}>Re-Book</Link>}
                    {tab === 'completed' && <Link className="primary-button history-review" to={`/review/${a.id}`}>Review</Link>}
                </div>
            </article>)}{!items.length && <p className="history-empty">{resource.loading ? 'Loading…' : resource.error || `No ${tab} appointments yet.`}</p>}</section>
    </Screen>;
}
export function ReviewPage() {
    const { id } = useParams();
    const endpoint = `/api/appointments/${id}`;
    const appointment = useResource<AppointmentDetail>(endpoint);
    const review = useResource<Review | null>(`${endpoint}/review`);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const action = useAction();
    const saved = review.data;
    return <Screen title="Review" back="/appointments/completed" kind="review-screen">
        <DemoNotice />
        {appointment.data && <section className="review-doctor">
            <AppointmentDoctor item={appointment.data}/>
        </section>}
        {review.error ? <Status message={review.error}/> : review.loading ? <Status message="Loading review…"/> : <form className="review-form" onSubmit={e => { e.preventDefault(); void action.run(async () => { await api(`${endpoint}/review`, 'POST', { rating, comment }); review.refresh(); }); }}>
            <fieldset className="review-stars">
                <legend>Rate your experience</legend>
                <div className="review-star-row">{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} className="review-star" aria-label={`${n} out of 5 stars`} aria-pressed={n === (saved?.rating ?? rating)} disabled={!!saved} onClick={() => setRating(n)}>{n <= (saved?.rating ?? rating) ? '★' : '☆'}</button>)}</div>
            </fieldset>
            <label>Comment<textarea value={saved?.comment ?? comment} disabled={!!saved} maxLength={500} onChange={e => setComment(e.target.value)}/></label>
            <p className="review-count">{(saved?.comment ?? comment).length} / 500</p>
            <Status message={saved ? 'Review saved.' : action.message}/>
            {!saved && <button className="primary-button" disabled={!rating || action.busy}>Add Review</button>}
            <Link className="secondary-button review-back" to="/appointments/completed">Back to appointments</Link>
        </form>}
    </Screen>;
}
