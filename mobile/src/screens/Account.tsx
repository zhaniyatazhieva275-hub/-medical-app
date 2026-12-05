import { useState } from 'react';
import { Text, View, Switch, Pressable } from 'react-native';
import { useAuth } from '../session';
import { api, type Payment } from '../api';
import { helpEntries } from '../data';
import { Screen, S, BLUE, Button, Card, Field, Password, Menu, Demo, Status, Chips, useParam, go, useAction, useFocusedResource } from '../ui';
export function Profile() { const auth = useAuth(), action = useAction(), [confirm, setConfirm] = useState(false); return <Screen title="My Profile">
        <View style={S.center}>
            <View style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: '#ccd7ff', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 46, color: BLUE, fontWeight: '700' }}>{auth.user?.name[0]?.toUpperCase()}</Text>
            </View>
            <Text style={S.h2}>{auth.user?.name}</Text>
            <Text style={S.muted}>{auth.user?.email}</Text>
        </View>
        <Menu label="Profile" to="/edit-profile"/>
        <Menu label="Favorite" to="/favorites"/>
        <Menu label="Payment" to="/payment"/>
        <Menu label="Privacy Policy" to="/privacy"/>
        <Menu label="Settings" to="/settings"/>
        <Menu label="Help Center" to="/help"/>
        {confirm ? <>
            <Text style={S.text}>Are you sure you want to log out?</Text>
            <Button label="Confirm Logout" disabled={action.busy} onPress={() => void action.run(async () => { await auth.signOut(); go('/welcome', undefined, true); })}/>
            <Button secondary label="Stay signed in" onPress={() => setConfirm(false)}/>
        </> : <Button secondary label="Logout" onPress={() => setConfirm(true)}/>}
        <Status message={action.message}/>
    </Screen>; }
export function EditProfile() { const auth = useAuth(), action = useAction(); const [name, setName] = useState(auth.user?.name || ''), [email, setEmail] = useState(auth.user?.email || ''), [phone, setPhone] = useState(auth.user?.phone || ''), [birth, setBirth] = useState(auth.user?.birth || ''); return <Screen title="Edit Profile" back="/account">
        <Demo />
        <Field label="Full Name" value={name} onChangeText={setName}/>
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address"/>
        <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad"/>
        <Field label="Date of Birth" value={birth} onChangeText={setBirth} placeholder="YYYY-MM-DD"/>
        <Button label="Update Profile" disabled={action.busy} onPress={() => void action.run(async () => { await api('/api/me', 'PATCH', { name, email, phone, birth }); await auth.refresh(); go('/account', undefined, true); })}/>
        <Status message={action.message}/>
    </Screen>; }
export function Privacy() { return <Screen title="Privacy Policy" back="/account">
        <Demo />
        <Card>
            <Text style={S.h2}>Student demonstration</Text>
            <Text style={S.text}>Demo account details, appointments, reviews, favorites, messages, and simulated payments are stored in the project database. Do not provide real personal, health, or payment information.</Text>
            <Text style={S.text}>Passwords are hashed. Mobile session tokens are stored using SecureStore on the device. Local HTTP is only for trusted demonstration networks.</Text>
            <Text style={S.text}>You may remove the demo account and linked records in Settings.</Text>
        </Card>
    </Screen>; }
export function Settings() { return <Screen title="Settings" back="/account">
        <Menu label="Notification Setting" to="/notification-settings"/>
        <Menu label="Password Manager" to="/password-manager"/>
        <Menu label="Delete Account" to="/delete-account"/>
    </Screen>; }
export function NotificationSettings() { const auth = useAuth(), action = useAction(); return <Screen title="Notification Setting" back="/settings">
        <Card>
            <View style={S.row}>
                <Text style={[S.text, { flex: 1 }]}>In-app notifications</Text>
                <Switch value={!!auth.user?.notifications} disabled={action.busy} onValueChange={enabled => void action.run(async () => { await api('/api/settings/notifications', 'PATCH', { enabled }); await auth.refresh(); })}/>
            </View>
            <Text style={S.muted}>Appointment and automated chat notifications.</Text>
        </Card>
        <Status message={action.message}/>
    </Screen>; }
export function PasswordManager() { const action = useAction(), [current, setCurrent] = useState(''), [next, setNext] = useState(''), [confirm, setConfirm] = useState(''); return <Screen title="Password Manager" back="/settings">
        <Password label="Current password" value={current} onChangeText={setCurrent}/>
        <Password label="New demo password" value={next} onChangeText={setNext}/>
        <Password label="Confirm new password" value={confirm} onChangeText={setConfirm}/>
        <Button label="Change Password" disabled={action.busy || !current || next.length < 8 || next !== confirm} onPress={() => void action.run(async () => { await api('/api/settings/password', 'POST', { current_password: current, new_password: next }); setCurrent(''); setNext(''); setConfirm(''); action.setMessage('Password updated. Other sessions were signed out.'); })}/>
        <Status message={action.message}/>
    </Screen>; }
export function DeleteAccount() { const auth = useAuth(), action = useAction(), [password, setPassword] = useState(''), [confirmation, setConfirmation] = useState(''); return <Screen title="Delete Account" back="/settings">
        <Text style={S.text}>This permanently deletes your demo account and linked records. Type DELETE and confirm your password.</Text>
        <Password label="Current password" value={password} onChangeText={setPassword}/>
        <Field label="Confirmation" value={confirmation} onChangeText={setConfirmation} placeholder="DELETE" autoCapitalize="characters"/>
        <Button label="Delete Demo Account" disabled={action.busy || !password || confirmation !== 'DELETE'} onPress={() => void action.run(async () => { await api('/api/settings/delete-account', 'POST', { password, confirmation }); await auth.clear(); go('/welcome', undefined, true); })}/>
        <Status message={action.message}/>
    </Screen>; }
export function PaymentPage() { const id = useParam('id'), res = useFocusedResource<Payment[]>('/api/demo-payments'), action = useAction(), [confirm, setConfirm] = useState(''); const list = res.data?.filter(p => !id || p.id === id) || []; return <Screen title="Payment" back="/account">
        <Demo />
        {list.map(p => <Card key={p.id}>
            <Text style={S.h2}>{p.doctor_name}</Text>
            <Text style={S.muted}>{p.appointment_date} · {p.appointment_time}</Text>
            <Text style={S.text}>{p.price} ₸ · {p.paid ? 'Demo paid' : p.status}</Text>
            {p.paid ? <Text style={S.muted}>Demo receipt: {p.payment_id}</Text> : p.status === 'upcoming' && (confirm === p.id ? <>
                <Text style={S.text}>Confirm simulated payment? No money will be charged.</Text>
                <Button label="Confirm Demo Payment" disabled={action.busy} onPress={() => void action.run(async () => { await api(`/api/demo-payments/${p.id}`, 'POST'); setConfirm(''); res.refresh(); })}/>
                <Button secondary label="Cancel" onPress={() => setConfirm('')}/>
            </> : <Button label="Simulate Payment" onPress={() => setConfirm(p.id)}/>)}
        </Card>)}
        {!list.length && <Text style={S.muted}>{res.loading ? 'Loading…' : 'No demo payments or appointments.'}</Text>}
        <Status message={res.error || action.message}/>
    </Screen>; }
export function HelpCenter() { const [tab, setTab] = useState('FAQ'), [category, setCategory] = useState('Popular Topic'), [query, setQuery] = useState(''), [opened, setOpened] = useState(''); const items = helpEntries.filter(e => (category === 'Popular Topic' || e.category === category) && `${e.question} ${e.answer}`.toLowerCase().includes(query.toLowerCase())); return <Screen title="Help Center" back="/account">
        <Chips values={['FAQ', 'Contact Us']} value={tab} onChange={setTab}/>
        {tab === 'FAQ' ? <>
            <Field label="Search questions" value={query} onChangeText={setQuery}/>
            <Chips values={['Popular Topic', 'General', 'Services']} value={category} onChange={setCategory}/>
            {items.map(e => <Pressable key={e.question} onPress={() => setOpened(opened === e.question ? '' : e.question)}>
                <Card>
                    <Text style={S.label}>{e.question} {opened === e.question ? '−' : '+'}</Text>
                    {opened === e.question && <Text style={S.text}>{e.answer}</Text>}
                </Card>
            </Pressable>)}
            {!items.length && <Text style={S.muted}>No matching questions.</Text>}
        </> : <Card>
            <Text style={S.h2}>Contact Us</Text>
            <Text style={S.text}>This is a student demo without a live support team. Contact your project administrator for help with the installation.</Text>
        </Card>}
    </Screen>; }
