import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, dateKey, offsetDate, useResource, type Message, type Notices } from '../api';
import { homeDoctors } from '../data';
import { Screen, Icon, Status, useAction } from '../components';
export function Messages() {
    return <Screen title="Messages">
        <p className="chat-notice">Fictional doctors · Automated demo replies only.</p>
        <section className="message-list">{homeDoctors.map(d => <Link key={d.id} className="message-contact" to={`/message/${d.id}`}>
                <img src={`/assets/${d.avatar}`} alt="Illustrated doctor avatar"/>
                <div>
                    <strong>{d.name}</strong>
                    <small>{d.specialty}</small>
                </div>
                <span>›</span>
            </Link>)}</section>
    </Screen>;
}
export function Chat() {
    const { id } = useParams();
    const doctor = homeDoctors.find(d => d.id === id);
    const endpoint = `/api/messages/${id}`;
    const resource = useResource<Message[]>(endpoint);
    const [body, setBody] = useState('');
    const action = useAction();
    return <Screen title={doctor?.name || 'Message'} back="/messages" kind="chat-screen">
        <p className="chat-notice">Educational demo. Do not enter real personal or medical details. This is not a medical consultation.</p>
        <section className="chat-list" aria-live="polite">{resource.data?.map(m => <article key={m.id} className={`chat-entry ${m.sender === 'user' ? 'outgoing' : 'incoming'}`}>
                <small>{m.sender === 'user' ? 'You' : 'Automated demo'}</small>
                <p>{m.body}</p>
                <time>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
            </article>)}{resource.loading && <p>Loading…</p>}</section>
        <Status message={resource.error || action.message}/>
        <form className="chat-form" onSubmit={e => { e.preventDefault(); void action.run(async () => { await api(endpoint, 'POST', { body: body.trim() }); setBody(''); resource.refresh(); }); }}>
            <label className="chat-input-label" htmlFor="chat-input">Test message</label>
            <textarea id="chat-input" value={body} maxLength={500} onChange={e => setBody(e.target.value)} placeholder="Write a fictional test message"/>
            <button disabled={!doctor || !body.trim() || action.busy}>Send</button>
        </form>
    </Screen>;
}
function dayLabel(time: number) { const key = dateKey(new Date(time)); return key === dateKey() ? 'Today' : key === dateKey(offsetDate(-1)) ? 'Yesterday' : key; }
export function Notifications() {
    const resource = useResource<Notices>('/api/notifications');
    const action = useAction();
    const navigate = useNavigate();
    const items = resource.data?.items || [];
    return <Screen title="Notification">
        <section className="notification-tools">
            <p>{resource.data?.unread ?? 0} unread</p>
            <button disabled={action.busy || !resource.data?.unread} onClick={() => void action.run(async () => { await api('/api/notifications/read-all', 'PATCH'); resource.refresh(); })}>Mark all</button>
        </section>
        <section className="notification-list">{items.map((n, i) => <div key={n.id}>
                {(i === 0 || dayLabel(items[i - 1].created_at) !== dayLabel(n.created_at)) && <h2 className="notification-day">{dayLabel(n.created_at)}</h2>}
                <button className={`notification-entry ${n.is_read ? '' : 'unread'}`} disabled={action.busy} onClick={() => void action.run(async () => { await api(`/api/notifications/${n.id}/read`, 'PATCH'); navigate(n.kind === 'message' ? `/message/${n.target_id}` : `/appointment/${n.target_id}`); })}>
                    <span className="notification-icon">
                        <Icon name={n.kind === 'message' ? 'chat' : 'calendar'}/>
                    </span>
                    <span className="notification-content">
                        <strong>{n.title}</strong>
                        <small>{n.body}</small>
                        <small>{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                    </span>
                </button>
            </div>)}{!items.length && <Status message={resource.loading ? 'Loading…' : resource.error || 'No notifications yet.'}/>}</section>
        <Status message={action.message}/>
    </Screen>;
}
