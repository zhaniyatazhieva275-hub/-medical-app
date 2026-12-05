import { useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { useAuth } from '../session';
import { dateKey, offsetDate, type Appointment, type Notices } from '../api';
import { homeDoctors } from '../data';
import { S, Screen, Button, Chips, Field, Card, Avatar, DoctorCard, Demo, Status, go, useParam, useFavorites, useFocusedResource } from '../ui';
export function Home() { const { user } = useAuth(), favorites = useFavorites(), appointments = useFocusedResource<Appointment[]>('/api/appointments'), notices = useFocusedResource<Notices>('/api/notifications'); const [search, setSearch] = useState(''), [day, setDay] = useState(dateKey()); const days = Array.from({ length: 7 }, (_, i) => dateKey(offsetDate(i))); const filtered = homeDoctors.filter(d => `${d.name} ${d.specialty} ${d.gender}`.toLowerCase().includes(search.toLowerCase())); return <Screen title="medical-app">
        <View style={S.row}>
            <View style={{ flex: 1 }}>
                <Text style={S.muted}>Hi, Welcome Back</Text>
                <Text style={S.h2}>{user?.name}</Text>
            </View>
            <Button secondary label={`♧ ${notices.data?.unread || 0}`} onPress={() => go('/notifications')}/>
            <Button secondary label="⚙" onPress={() => go('/settings')}/>
        </View>
        <View style={S.wrap}>
            <Button label="Doctors" onPress={() => go('/doctors')}/>
            <Button secondary label="♡ Favorite" onPress={() => go('/favorites')}/>
        </View>
        <Field label="Search doctors" value={search} onChangeText={setSearch} placeholder="Search..."/>
        <Card>
            <Text style={S.h2}>Your Schedule</Text>
            <Chips values={days} value={day} onChange={setDay}/>
            {appointments.data?.filter(a => a.appointment_date === day && a.status === 'upcoming').map(a => <Pressable key={a.id} onPress={() => go('/appointment', { id: a.id })}>
                <Text style={S.text}>{a.appointment_time} · {a.doctor_name}</Text>
            </Pressable>)}
            {!appointments.data?.some(a => a.appointment_date === day && a.status === 'upcoming') && <Text style={S.muted}>No upcoming appointments for this day.</Text>}
        </Card>
        <Text style={S.h2}>Doctors</Text>
        {filtered.map(d => <DoctorCard key={d.id} doctor={d} favorites={favorites}/>)}
        <Status message={favorites.error || favorites.message || appointments.error || notices.error}/>
        <Demo />
    </Screen>; }
export function Doctors() { const favorites = useFavorites(); const [search, setSearch] = useState(''), [gender, setGender] = useState('All'), [sort, setSort] = useState('A–Z'); const items = homeDoctors.filter(d => (gender === 'All' || d.gender === gender) && `${d.name} ${d.specialty}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => sort === 'Rating' ? Number(b.rating) - Number(a.rating) : a.name.localeCompare(b.name)); return <Screen title="Doctors" back="/home">
        <Field label="Search" value={search} onChangeText={setSearch}/>
        <Text style={S.label}>Sort by</Text>
        <Chips values={['A–Z', 'Rating']} value={sort} onChange={setSort}/>
        <Chips values={['All', 'Male', 'Female']} value={gender} onChange={setGender}/>
        {items.map(d => <DoctorCard key={d.id} doctor={d} favorites={favorites}/>)}
        {!items.length && <Text style={S.muted}>No doctors found.</Text>}
        <Status message={favorites.error || favorites.message}/>
    </Screen>; }
export function DoctorProfile() { const id = useParam('id'), doctor = homeDoctors.find(d => d.id === id), favorites = useFavorites(); const [day, setDay] = useState(dateKey()), [month, setMonth] = useState(new Date().getMonth()), [year, setYear] = useState(new Date().getFullYear()); function shift(delta: number) { const next = new Date(year, month + delta, 1); setYear(next.getFullYear()); setMonth(next.getMonth()); } const dates = Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, i) => dateKey(new Date(year, month, i + 1))); if (!doctor)
    return <Screen title="Doctor" back="/doctors">
        <Text>Doctor not found.</Text>
    </Screen>; return <Screen title="Doctor Info" back="/doctors">
        <Card>
            <View style={S.center}>
                <Avatar id={doctor.id} large/>
                <Text style={S.h2}>{doctor.name}</Text>
                <Text style={S.text}>{doctor.specialty}</Text>
                <Text style={S.chipText}>★ {doctor.rating} · {doctor.gender} · {doctor.experience} years</Text>
            </View>
            <Button secondary label={favorites.data?.doctors.includes(id) ? '♥ Saved' : '♡ Favorite'} disabled={!favorites.data || favorites.busy} onPress={() => favorites.toggle(id, 'doctors')}/>
            <Button secondary label="Message" onPress={() => go('/message', { id })}/>
        </Card>
        <Text style={S.h2}>Profile</Text>
        <Text style={S.text}>{doctor.focus}</Text>
        <Text style={S.h2}>Career Path</Text>
        <Text style={S.text}>{doctor.experience} years of fictional professional experience.</Text>
        <Text style={S.h2}>Highlights</Text>
        <Text style={S.text}>Educational dermatology profile.</Text>
        <View style={S.row}>
            <Button secondary label="‹" onPress={() => shift(-1)}/>
            <Text style={[S.h2, { flex: 1, textAlign: 'center' }]}>{new Date(year, month).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</Text>
            <Button secondary label="›" onPress={() => shift(1)}/>
        </View>
        <View style={S.wrap}>{dates.map(d => <Pressable key={d} disabled={d < dateKey()} onPress={() => setDay(d)} style={[S.chip, d === day && S.chipOn, d < dateKey() && { opacity: .35 }]}>
                <Text style={[S.chipText, d === day && S.chipTextOn]}>{d.slice(-2)}</Text>
            </Pressable>)}</View>
        <Button label={`Schedule · ${day}`} onPress={() => go('/schedule', { id, day })}/>
        <Status message={favorites.error || favorites.message}/>
        <Demo />
    </Screen>; }
export function FavoritesPage() { const favorites = useFavorites(); const [tab, setTab] = useState('Doctors'); const kind = tab === 'Doctors' ? 'doctors' : 'services'; const saved = homeDoctors.filter(d => favorites.data?.[kind].includes(d.id)); return <Screen title="Favorites" back="/home">
        <Chips values={['Doctors', 'Services']} value={tab} onChange={setTab}/>
        {saved.map(d => <DoctorCard key={d.id} doctor={d} favorites={favorites} kind={kind}/>)}
        {!saved.length && <Text style={S.muted}>{favorites.loading ? 'Loading…' : 'No favorites yet.'}</Text>}
        {kind === 'services' && homeDoctors.filter(d => !favorites.data?.services.includes(d.id)).map(d => <Card key={d.id}>
            <Text style={S.text}>{d.specialty} · Demo consultation</Text>
            <Button label="♡ Save service" secondary disabled={!favorites.data || favorites.busy} onPress={() => favorites.toggle(d.id, 'services')}/>
        </Card>)}
        <Status message={favorites.message || favorites.error}/>
    </Screen>; }
