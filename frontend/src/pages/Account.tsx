import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, dateKey, useResource, type Payment } from '../api';
import { useAuth } from '../session';
import { homeDoctors, helpEntries } from '../data';
import { Screen, Icon, MenuItem, Status, formValues, useAction } from '../components';
export function Profile() {
    const { user, clear } = useAuth();
    const navigate = useNavigate();
    const action = useAction();
    const [confirm, setConfirm] = useState(false);
    return <Screen title="My Profile" kind="account-screen">
        <section className="account-identity">
            <div className="account-avatar">{user?.name.charAt(0).toUpperCase()}</div>
            <h2>{user?.name}</h2>
            <p>{user?.email}</p>
        </section>
        <section className="account-menu">
            <MenuItem label="Profile" icon="user" to="/edit-profile"/>
            <MenuItem label="Favorite" icon="heart" to="/favorites"/>
            <MenuItem label="Payment Method" icon="wallet" to="/payment"/>
            <MenuItem label="Privacy Policy" icon="shield" to="/privacy"/>
            <MenuItem label="Settings" icon="settings" to="/settings"/>
            <MenuItem label="Help Center" icon="help" to="/help"/>
            <button className="account-menu-item" onClick={() => setConfirm(true)}>
                <span className="account-menu-icon">
                    <Icon name="logout"/>
                </span>
                <span>Logout</span>
                <span>›</span>
            </button>
            {confirm && <div className="react-confirm">
                <p>Are you sure you want to log out?</p>
                <button className="primary-button" disabled={action.busy} onClick={() => void action.run(async () => { await api('/api/logout', 'POST'); clear(); navigate('/welcome', { replace: true }); })}>Yes, Logout</button>
                <button className="secondary-button" onClick={() => setConfirm(false)}>Cancel</button>
            </div>}
        </section>
        <Status message={action.message}/>
    </Screen>;
}
export function EditProfile() {
    const { user, refresh } = useAuth();
    const action = useAction();
    return <Screen title="Edit Profile" back="/account" kind="account-screen">
        <section className="account-identity">
            <div className="account-avatar">{user?.name.charAt(0).toUpperCase()}</div>
            <p>Use fictional details for this demo.</p>
        </section>
        {user && <form className="account-form" onSubmit={e => { const values = formValues(e); void action.run(async () => { await api('/api/me', 'PATCH', values); await refresh(); action.setMessage('Profile updated.'); }); }}>
            <label>Full Name<input name="name" required minLength={2} maxLength={100} defaultValue={user.name}/></label>
            <label>Phone Number<input name="phone" type="tel" maxLength={25} defaultValue={user.phone}/></label>
            <label>Email<input name="email" type="email" required maxLength={254} defaultValue={user.email}/></label>
            <label>Date Of Birth<input name="birth" type="date" max={dateKey()} defaultValue={user.birth}/></label>
            <button className="primary-button" disabled={action.busy}>Update Profile</button>
        </form>}
        <Status message={action.message}/>
    </Screen>;
}
export function Privacy() {
    return <Screen title="Privacy Policy" back="/account" kind="account-screen">
        <section className="account-copy">
            <h2>Educational demo</h2>
            <p>Use fictional information only. This application does not offer medical consultations or real payments.</p>
            <h2>Stored data</h2>
            <p>Demo account details, appointments, favorites, messages, reviews and simulated receipts are stored for the project. Passwords are hashed and access is restricted to the signed-in account.</p>
            <h2>Delete demo data</h2>
            <p>Go to Settings → Delete Account to remove your demo account and associated records.</p>
        </section>
    </Screen>;
}
export function Settings() {
    return <Screen title="Settings" back="/account" kind="account-screen">
        <section className="account-menu">
            <MenuItem label="Notification Setting" icon="bell" to="/notification-settings"/>
            <MenuItem label="Password Manager" icon="shield" to="/password-manager"/>
            <MenuItem label="Delete Account" icon="logout" to="/delete-account"/>
        </section>
    </Screen>;
}
export function NotificationSettings() {
    const { user, refresh } = useAuth();
    const action = useAction();
    return <Screen title="Notification Setting" back="/settings" kind="account-screen">
        <section className="account-copy">
            <label className="account-switch-row">General Notification<input type="checkbox" role="switch" checked={!!user?.notifications} disabled={action.busy} onChange={e => { const enabled = e.target.checked; void action.run(async () => { await api('/api/settings/notifications', 'PATCH', { enabled }); await refresh(); action.setMessage('Preference saved.'); }); }}/></label>
            <p>Enable in-app demo appointment and message notifications.</p>
        </section>
        <Status message={action.message}/>
    </Screen>;
}
export function PasswordManager() {
    const action = useAction();
    return <Screen title="Password Manager" back="/settings" kind="account-screen">
        <form className="account-form" onSubmit={e => { const form = e.currentTarget; const data = formValues(e); void action.run(async () => { if (data.new_password !== data.confirmation)
        throw new Error('Passwords do not match.'); await api('/api/settings/password', 'POST', { current_password: data.current_password, new_password: data.new_password }); form.reset(); action.setMessage('Password changed.'); }); }}>
            <label>Current Password<input name="current_password" type="password" required maxLength={128} autoComplete="current-password"/></label>
            <label>New Password<input name="new_password" type="password" required minLength={8} maxLength={128} autoComplete="new-password"/></label>
            <label>Confirm New Password<input name="confirmation" type="password" required minLength={8} maxLength={128} autoComplete="new-password"/></label>
            <button className="primary-button" disabled={action.busy}>Change Password</button>
        </form>
        <Status message={action.message}/>
    </Screen>;
}
export function DeleteAccount() {
    const action = useAction();
    const { clear } = useAuth();
    const navigate = useNavigate();
    return <Screen title="Delete Account" back="/settings" kind="account-screen">
        <p className="account-copy">Permanently remove this demo account and its linked records. This cannot be undone.</p>
        <form className="account-form" onSubmit={e => { const data = formValues(e); void action.run(async () => { await api('/api/settings/delete-account', 'POST', data); clear(); navigate('/welcome', { replace: true }); }); }}>
            <label>Current Password<input name="password" required type="password" maxLength={128} autoComplete="current-password"/></label>
            <label>Type DELETE to confirm<input name="confirmation" required pattern="DELETE" autoComplete="off"/></label>
            <button className="primary-button" disabled={action.busy}>Delete Demo Account</button>
        </form>
        <Status message={action.message}/>
    </Screen>;
}
export function PaymentPage() {
    const { id } = useParams();
    const resource = useResource<Payment[]>('/api/demo-payments');
    const action = useAction();
    const item = resource.data?.find(a => a.id === id);
    const doctor = homeDoctors.find(d => d.id === item?.doctor_id);
    return <Screen title="Payment" back={id ? '/payment' : '/account'} kind="account-screen payment-screen">
        <p className="booking-demo">Simulation only · No real money, cards or bank details.</p>
        <section className="account-copy">{resource.loading ? <p>Loading…</p> : resource.error ? <p>{resource.error}</p> : !id ? <>
                <h2>Demo appointments</h2>
                {resource.data?.map(a => <Link key={a.id} className="payment-list-item" to={`/payment/${a.id}`}>
                    <strong>{a.doctor_name}</strong>
                    <span>{a.appointment_date} · {a.appointment_time} · ${a.price}.00 demo · {a.paid ? 'Paid (demo)' : a.status}</span>
                </Link>)}
                {!resource.data?.length && <p>No appointments available for demo payment.</p>}
            </> : item ? <>
                <div className="payment-total">
                    <span>Demo total</span>
                    <strong>${item.price}.00</strong>
                    <small>Not a real charge</small>
                </div>
                <section className="payment-summary">
                    {doctor && <img src={`/assets/${doctor.avatar}`} alt="Fictional doctor avatar"/>}
                    <div>
                        <strong>{item.doctor_name}</strong>
                        <p>{item.appointment_date} · {item.appointment_time}</p>
                    </div>
                </section>
                <div className="payment-method">
                    <span className="account-menu-icon">
                        <Icon name="wallet"/>
                    </span>
                    <div>
                        <strong>Demo payment method</strong>
                        <p>No bank details required.</p>
                    </div>
                </div>
                {item.paid ? <p>✓ Demo payment successful. No money was charged.</p> : item.status === 'upcoming' ? <button className="primary-button payment-pay" disabled={action.busy} onClick={() => void action.run(async () => { await api(`/api/demo-payments/${id}`, 'POST'); resource.refresh(); })}>Simulate Payment</button> : <p>Only upcoming demo appointments can be paid.</p>}
            </> : <p>Appointment not found.</p>}</section>
        <Status message={action.message}/>
    </Screen>;
}
export function HelpCenter() {
    const [tab, setTab] = useState('FAQ');
    const [category, setCategory] = useState('Popular Topic');
    const [query, setQuery] = useState('');
    const entries = helpEntries.filter(e => (category === 'Popular Topic' || category === e.category) && `${e.question} ${e.answer}`.toLowerCase().includes(query.toLowerCase().trim()));
    return <Screen title="Help Center" back="/account" kind="account-screen">
        <section className="help-banner">
            <p>How can we help you?</p>
            <label className="help-search">
                <Icon name="search"/>
                <input type="search" placeholder="Search" value={query} onChange={e => setQuery(e.target.value)}/>
            </label>
        </section>
        <div className="help-tabs">{['FAQ', 'Contact Us'].map(t => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
        {tab === 'FAQ' ? <>
            <div className="help-tabs help-categories">{['Popular Topic', 'General', 'Services'].map(c => <button key={c} className={c === category ? 'active' : ''} onClick={() => setCategory(c)}>{c}</button>)}</div>
            <section className="help-results">{entries.map(e => <details key={e.question}>
                    <summary>{e.question}</summary>
                    <p>{e.answer}</p>
                </details>)}{!entries.length && <p>No matching questions.</p>}</section>
        </> : <section className="help-results">
            <p>This is a student project. There is no real medical support service. For project questions contact your instructor or project team.</p>
        </section>}
    </Screen>;
}
