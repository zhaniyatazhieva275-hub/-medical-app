import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { dateKey, offsetDate, useResource, type Appointment, type Notices } from '../api';
import { homeDoctors } from '../data';
import { Screen, Icon, Status, DoctorCard, FavoriteButton, useFavorites } from '../components';
import { useAuth } from '../session';
function matches(query: string) { const text = query.trim().toLowerCase(); return homeDoctors.filter(d => `${d.name} ${d.specialty} ${d.gender}`.toLowerCase().includes(text)); }
export function Home() {
    const { user } = useAuth();
    const [query, setQuery] = useState('');
    const [day, setDay] = useState(dateKey());
    const favorites = useFavorites();
    const appointments = useResource<Appointment[]>('/api/appointments');
    const notices = useResource<Notices>('/api/notifications');
    return <Screen>
        <header className="home-header">
            <div className="home-user-avatar">{user?.name.charAt(0).toUpperCase()}</div>
            <div className="home-greeting">
                <span>Hi, Welcome Back</span>
                <h1>{user?.name}</h1>
            </div>
            <Link className="home-round notification-bell" to="/notifications" aria-label="Notifications">
                <Icon name="bell"/>
                {!!notices.data?.unread && <span className="react-count">{notices.data.unread}</span>}
            </Link>
            <Link className="home-round" to="/settings" aria-label="Settings">
                <Icon name="settings"/>
            </Link>
        </header>
        <div className="home-tools">
            <Link className="react-shortcut" to="/doctors"><Icon name="doctor"/>Doctors</Link>
            <Link className="react-shortcut" to="/favorites"><Icon name="heart"/>Favorite</Link>
            <label className="home-search">
                <input type="search" placeholder="Search doctors" value={query} onChange={e => setQuery(e.target.value)}/>
                <Icon name="search"/>
            </label>
        </div>
        <section className="home-calendar">
            <div className="home-days">{Array.from({ length: 7 }, (_, i) => offsetDate(i)).map(d => <button type="button" key={dateKey(d)} className={`home-day ${day === dateKey(d) ? 'selected' : ''}`} onClick={() => setDay(dateKey(d))}>
                    <strong>{d.getDate()}</strong>
                    <span>{d.toLocaleDateString('en', { weekday: 'short' })}</span>
                </button>)}</div>
            <div className="home-schedule-box">
                <h2>{day}</h2>
                {appointments.loading ? 'Loading…' : appointments.data?.filter(a => a.appointment_date === day && a.status !== 'cancelled').length ? appointments.data.filter(a => a.appointment_date === day && a.status !== 'cancelled').map(a => <Link className="home-appointment-link" key={a.id} to={`/appointment/${a.id}`}>{a.appointment_time} · {a.doctor_name}</Link>) : <p className="home-empty">{appointments.error || 'No appointments on this day.'}</p>}
            </div>
        </section>
        <section className="home-specialists">
            <h2>Our specialists</h2>
            <div className="home-doctors">{matches(query).map(d => <DoctorCard key={d.id} doctor={d} favorites={favorites} compact/>)}</div>
            <p className="home-disclaimer">Illustrative profiles and ratings. Educational demo only.</p>
        </section>
        <Status message={favorites.error || favorites.message}/>
    </Screen>;
}
export function Doctors() {
    const [query, setQuery] = useState('');
    const [gender, setGender] = useState('All');
    const [sort, setSort] = useState('name');
    const favorites = useFavorites();
    const items = matches(query).filter(d => gender === 'All' || d.gender === gender).sort((a, b) => sort === 'rating' ? Number(b.rating) - Number(a.rating) : a.name.localeCompare(b.name));
    return <Screen title="Doctors">
        <section className="catalog-controls">
            <label className="home-search catalog-search">
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search doctors" type="search"/>
                <Icon name="search"/>
            </label>
            <div className="catalog-filter-row">
                <span>Sort by</span>
                {['name', 'rating'].map(s => <button key={s} aria-pressed={sort === s} onClick={() => setSort(s)}>{s === 'name' ? 'A–Z' : 'Rating'}</button>)}
            </div>
            <div className="catalog-filter-row">
                <span>Gender</span>
                {['All', 'Male', 'Female'].map(g => <button key={g} aria-pressed={gender === g} onClick={() => setGender(g)}>{g}</button>)}
            </div>
            <p className="catalog-count-row">{items.length} doctors</p>
        </section>
        <section className="catalog-results">{items.map(d => <DoctorCard key={d.id} doctor={d} favorites={favorites}/>)}{!items.length && <p className="doctor-empty">No doctors found.</p>}</section>
        <Status message={favorites.error || favorites.message}/>
    </Screen>;
}
export function DoctorProfile() {
    const { id } = useParams();
    const doctor = homeDoctors.find(d => d.id === id);
    const favorites = useFavorites();
    const [selected, setSelected] = useState(dateKey());
    const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
    const first = (month.getDay() + 6) % 7;
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    if (!doctor)
        return <Screen title="Doctor Info" back="/doctors">
        <Status message="Doctor not found."/>
    </Screen>;
    return <Screen title="Doctor Info" back="/doctors" kind="doctor-profile-screen">
        <section className="profile-doctor-card">
            <div className="profile-doctor-top">
                <img className="profile-portrait" src={`/assets/${doctor.avatar}`} alt="Illustrated doctor avatar"/>
                <div className="profile-focus">
                    <span className="profile-experience">{doctor.experience} years experience</span>
                    <p>
                        <strong>Focus:</strong> 
                        {doctor.focus}
                    </p>
                </div>
            </div>
            <div className="profile-identity">
                <h2>{doctor.name}</h2>
                <p>{doctor.specialty}</p>
            </div>
            <div className="catalog-meta profile-meta">
                <span>★ {doctor.rating}</span>
                <span>{doctor.gender}</span>
                <FavoriteButton doctor={doctor} favorites={favorites}/>
            </div>
            <Link className="profile-schedule-button" to={`/schedule/${doctor.id}/${selected}`}><Icon name="calendar"/> Schedule</Link>
            <Link className="profile-chat-button" to={`/message/${doctor.id}`}><Icon name="chat"/> Message</Link>
        </section>
        <section className="profile-description">
            <h2>Profile</h2>
            <p>Fictional specialist in {doctor.specialty}.</p>
            <h2>Career Path</h2>
            <p>{doctor.experience} years of illustrative experience.</p>
            <h2>Highlights</h2>
            <p>{doctor.focus}</p>
        </section>
        <section className="profile-calendar">
            <div className="profile-month-heading">
                <button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))}>‹</button>
                <h2>{month.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</h2>
                <button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))}>›</button>
            </div>
            <div className="profile-weekdays">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <span key={d}>{d}</span>)}</div>
            <div className="profile-days">{Array.from({ length: first }, (_, i) => <span key={`blank${i}`}/>)}{Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)).map(d => <button key={dateKey(d)} className="profile-day" aria-pressed={selected === dateKey(d)} disabled={dateKey(d) < dateKey() || dateKey(d) > dateKey(offsetDate(90))} onClick={() => setSelected(dateKey(d))}>{d.getDate()}</button>)}</div>
            <p className="profile-date-note">Selected: {selected}</p>
        </section>
        <Status message={favorites.message || favorites.error}/>
    </Screen>;
}
export function FavoritesPage() {
    const [tab, setTab] = useState<'doctors' | 'services'>('doctors');
    const favorites = useFavorites();
    const items = tab === 'doctors' ? homeDoctors.filter(d => favorites.data?.doctors.includes(d.id)) : homeDoctors;
    return <Screen title="Favorite">
        <div className="favorite-tabs">{(['doctors', 'services'] as const).map(t => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t === 'doctors' ? 'Doctors' : 'Services'}</button>)}</div>
        <section className="catalog-results">{items.map(d => tab === 'doctors' ? <DoctorCard key={d.id} doctor={d} favorites={favorites}/> : <article className="favorite-service-card" key={d.id}>
                <div className="favorite-service-header">
                    <h2>{d.specialty}</h2>
                    <FavoriteButton doctor={d} kind="services" favorites={favorites}/>
                </div>
                <p>{d.focus}</p>
                <Link className="doctor-info-link" to={`/doctor/${d.id}`}>View doctor</Link>
            </article>)}{favorites.loading ? <p>Loading…</p> : !items.length && <p className="doctor-empty">No favorite doctors yet. <Link to="/doctors">Browse doctors</Link></p>}</section>
        <Status message={favorites.message || favorites.error}/>
    </Screen>;
}
