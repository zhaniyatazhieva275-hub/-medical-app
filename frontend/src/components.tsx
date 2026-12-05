import { useState, type ReactNode, type FormEvent } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { api, errorMessage, useResource, type Favorites } from './api';
import type { HomeDoctor } from './data';
const icons: Record<string, ReactNode> = {
    home: <path d="m3 10 9-7 9 7v10H3z M9 20v-7h6v7"/>,
    chat: <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5Z"/>,
    user: <>
        <circle cx="12" cy="7" r="4"/>
        <path d="M4 21v-2a8 8 0 0 1 16 0v2Z"/>
    </>,
    calendar: <>
        <rect x="3" y="5" width="18" height="16" rx="2"/>
        <path d="M7 3v4M17 3v4M3 10h18M7 14h2m3 0h2m3 0h2"/>
    </>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>,
    bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>,
    settings: <>
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>
    </>,
    doctor: <>
        <path d="M4 3v6a5 5 0 0 0 10 0V3M4 3h3m4 0h3M9 14v3a4 4 0 0 0 8 0v-3"/>
        <circle cx="17" cy="11" r="3"/>
    </>,
    wallet: <>
        <rect x="3" y="5" width="18" height="14" rx="3"/>
        <path d="M3 10h18m-5 4h2"/>
    </>,
    shield: <>
        <path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6z"/>
        <path d="m9 12 2 2 4-4"/>
    </>,
    help: <>
        <circle cx="12" cy="12" r="9"/>
        <path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3h.01"/>
    </>,
    logout: <path d="M10 4H4v16h6m4-12 4 4-4 4m-6-4h13"/>,
    search: <>
        <circle cx="10" cy="10" r="6"/>
        <path d="m15 15 6 6"/>
    </>,
};
export function Icon({ name }: {
    name: string;
}) { return <svg className="home-icon" viewBox="0 0 24 24" aria-hidden="true">{icons[name]}</svg>; }
export function Header({ title, back = '/home' }: {
    title: string;
    back?: string;
}) { return <header className="catalog-header">
        <Link className="back-link" to={back} aria-label="Go back">‹</Link>
        <h1>{title}</h1>
        <span />
    </header>; }
export function Navigation() { return <nav className="home-nav" aria-label="Main navigation">{[['home', 'Home'], ['chat', 'Messages'], ['user', 'Profile'], ['calendar', 'Appointments']].map(([icon, label], i) => <NavLink key={label} to={['/home', '/messages', '/account', '/appointments'][i]}>
            <Icon name={icon}/>
            <span>{label}</span>
        </NavLink>)}</nav>; }
export function Screen({ title, back, children, kind = '', nav = true }: {
    title?: string;
    back?: string;
    children: ReactNode;
    kind?: string;
    nav?: boolean;
}) { return <main className={`home-screen ${kind}`}>{title && <Header title={title} back={back}/>} {children}{nav && <Navigation />}</main>; }
export function Status({ message }: {
    message?: string;
}) { return <p className="home-status account-feedback" role="status">{message}</p>; }
export function DemoNotice() { return <p className="demo-notice booking-demo">Educational demo. Fictional doctors only. Do not enter real medical, identity or bank details.</p>; }
export function MenuItem({ label, icon, to }: {
    label: string;
    icon: string;
    to: string;
}) { return <Link className="account-menu-item" to={to}>
        <span className="account-menu-icon">
            <Icon name={icon}/>
        </span>
        <span>{label}</span>
        <span>›</span>
    </Link>; }
export function useFavorites() {
    const resource = useResource<Favorites>('/api/favorites');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    async function toggle(id: string, kind: keyof Favorites) {
        if (!resource.data || busy)
            return;
        setBusy(true);
        setMessage('');
        try {
            await api(`/api/favorites/${kind}/${id}`, 'PUT', { saved: !resource.data[kind].includes(id) });
            resource.refresh();
        }
        catch (error) {
            setMessage(errorMessage(error));
        }
        finally {
            setBusy(false);
        }
    }
    return { ...resource, busy, message, toggle };
}
export type FavoriteState = ReturnType<typeof useFavorites>;
export function FavoriteButton({ doctor, kind = 'doctors', favorites }: {
    doctor: HomeDoctor;
    kind?: keyof Favorites;
    favorites: FavoriteState;
}) {
    const saved = favorites.data?.[kind].includes(doctor.id) ?? false;
    return <button className="favorite-toggle" type="button" disabled={favorites.busy || favorites.loading || !favorites.data} aria-pressed={saved} aria-label={saved ? 'Remove from favorites' : 'Add to favorites'} onClick={() => void favorites.toggle(doctor.id, kind)}>
        <Icon name="heart"/>
    </button>;
}
export function DoctorCard({ doctor, favorites, compact = false }: {
    doctor: HomeDoctor;
    favorites: FavoriteState;
    compact?: boolean;
}) {
    if (compact)
        return <article className="home-doctor-card">
        <img className="home-portrait" src={`/assets/${doctor.avatar}`} alt={`${doctor.gender} doctor avatar`}/>
        <div className="home-doctor-content">
            <div className="home-doctor-name">
                <Link className="home-doctor-link" to={`/doctor/${doctor.id}`}>
                    <strong>{doctor.name}</strong>
                </Link>
                <span>{doctor.specialty}</span>
            </div>
            <div className="home-doctor-meta">
                <span>★ {doctor.rating}</span>
                <span>{doctor.gender}</span>
                <Link className="home-doctor-info-link" to={`/doctor/${doctor.id}`}>Info</Link>
                <FavoriteButton doctor={doctor} favorites={favorites}/>
            </div>
        </div>
    </article>;
    return <article className="catalog-card">
        <img className="catalog-portrait" src={`/assets/${doctor.avatar}`} alt={`${doctor.gender} doctor avatar`}/>
        <div className="catalog-card-info">
            <div className="catalog-card-top">
                <strong>{doctor.name}</strong>
                <FavoriteButton doctor={doctor} favorites={favorites}/>
            </div>
            <p>{doctor.specialty}</p>
            <div className="catalog-meta">
                <span>★ {doctor.rating}</span>
                <span>{doctor.gender}</span>
            </div>
            <Link className="doctor-info-link" to={`/doctor/${doctor.id}`}>Info</Link>
        </div>
    </article>;
}
export function useAction() {
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    async function run(action: () => Promise<void>) { if (busy)
        return; setBusy(true); setMessage(''); try {
        await action();
    }
    catch (error) {
        setMessage(errorMessage(error));
    }
    finally {
        setBusy(false);
    } }
    return { busy, message, setMessage, run };
}
export function formValues(event: FormEvent<HTMLFormElement>) { event.preventDefault(); return Object.fromEntries(new FormData(event.currentTarget)); }
