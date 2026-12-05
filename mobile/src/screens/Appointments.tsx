import { useState } from 'react';
import { Text, View, Alert } from 'react-native';
import { useAuth } from '../session';
import { api, dateKey, offsetDate, type Appointment, type AppointmentDetail, type Slot, type Review } from '../api';
import { homeDoctors } from '../data';
import { Screen, S, Button, Card, Chips, Field, Avatar, Status, Demo, useParam, go, useAction, useFocusedResource } from '../ui';
export function Schedule() {
    const initialDoctor = useParam('id'), initialDay = useParam('day');
    const { user } = useAuth();
    const [id, setId] = useState(initialDoctor || homeDoctors[0].id), [day, setDay] = useState(initialDay && initialDay >= dateKey() ? initialDay : dateKey()), [time, setTime] = useState(''), [booking, setBooking] = useState('Yourself'), [name, setName] = useState(user?.name || ''), [age, setAge] = useState(''), [gender, setGender] = useState(''), [note, setNote] = useState('');
    const action = useAction(), slots = useFocusedResource<{
        day: string;
        slots: Slot[];
    }>(`/api/doctors/${id}/availability?day=${encodeURIComponent(day)}`);
    const doctor = homeDoctors.find(d => d.id === id), available = slots.data?.slots.filter(s => s.available).map(s => s.time) || [];
    const days = Array.from({ length: 14 }, (_, i) => dateKey(offsetDate(i)));
    return <Screen title="Schedule" back="/doctors">
        <Demo />
        <Text style={S.label}>Select doctor</Text>
        <View style={S.wrap}>{homeDoctors.map(d => <Button key={d.id} label={d.name.split(',')[0]} secondary={d.id !== id} onPress={() => { setId(d.id); setTime(''); }}/>)}</View>
        {doctor && <Card>
            <View style={S.row}>
                <Avatar id={id}/>
                <View style={{ flex: 1 }}>
                    <Text style={S.text}>{doctor.name}</Text>
                    <Text style={S.muted}>{doctor.specialty}</Text>
                </View>
            </View>
        </Card>}
        <Text style={S.h2}>Date</Text>
        <Chips values={days} value={day} onChange={v => { setDay(v); setTime(''); }}/>
        <Field label="Or enter date (YYYY-MM-DD)" value={day} onChangeText={v => { setDay(v); setTime(''); }}/>
        <Text style={S.h2}>Available time</Text>
        {slots.loading ? <Text style={S.muted}>Loading slots…</Text> : <Chips values={available} value={time} onChange={setTime}/>} 
        {!slots.loading && !available.length && <Text style={S.muted}>No available time.</Text>}
        <Text style={S.h2}>Patient Details</Text>
        <Chips values={['Yourself', 'Another Person']} value={booking} onChange={v => { setBooking(v); setName(v === 'Yourself' ? user?.name || '' : ''); }}/>
        <Field label="Fictional patient name" value={name} onChangeText={setName}/>
        <Field label="Demo age (optional)" value={age} onChangeText={setAge} keyboardType="number-pad"/>
        <Chips values={['Male', 'Female', 'Other']} value={gender} onChange={setGender}/>
        <Field label="Test note (optional, no medical details)" value={note} onChangeText={setNote} maxLength={300} multiline/>
        <Status message={action.message || slots.error}/>
        <Button label="Confirm Appointment" disabled={action.busy || !available.includes(time) || name.trim().length < 2} onPress={() => void action.run(async () => { try {
        const result = await api<{
            id: string;
        }>('/api/appointments', 'POST', { doctor_id: id, appointment_date: day, appointment_time: time, booking_for: booking === 'Yourself' ? 'self' : 'another', patient_name: name, age: age ? Number(age) : null, gender, note });
        go('/appointment', { id: result.id }, true);
    }
    catch (err) {
        slots.refresh();
        throw err;
    } })}/>
    </Screen>;
}
const states = { upcoming: 'Upcoming', completed: 'Complete', cancelled: 'Cancelled' };
export function AppointmentDetails() { const id = useParam('id'), res = useFocusedResource<AppointmentDetail>(`/api/appointments/${id}`), action = useAction(); const a = res.data; const [confirm, setConfirm] = useState(false); return <Screen title="Your Appointment" back="/appointments">
        {a && <>
            <Card>
                <View style={S.row}>
                    <Avatar id={a.doctor_id}/>
                    <View style={{ flex: 1 }}>
                        <Text style={S.h2}>{a.doctor_name}</Text>
                        <Text style={S.muted}>{a.specialty}</Text>
                    </View>
                </View>
                <Text style={S.chipText}>{states[a.status]}</Text>
                <Text style={S.text}>{a.appointment_date} · {a.appointment_time}</Text>
                <Text style={S.muted}>30 minutes · Demo</Text>
            </Card>
            <Card>
                <Text style={S.h2}>Patient Information</Text>
                <Text style={S.text}>{a.patient_name}</Text>
                <Text style={S.muted}>{a.booking_for === 'self' ? 'Yourself' : 'Another person'}{a.age !== null ? ` · Age: ${a.age}` : ''}{a.gender ? ` · ${a.gender}` : ''}</Text>
                <Text style={S.text}>{a.note || 'No note'}</Text>
            </Card>
            {a.status === 'upcoming' && <>
                <Button label="Demo Payment" onPress={() => go('/payment', { id })}/>
                {confirm ? <>
                    <Text style={S.text}>Cancel this demonstration appointment?</Text>
                    <Button label="Confirm cancellation" disabled={action.busy} onPress={() => void action.run(async () => { await api(`/api/appointments/${id}/cancel`, 'PATCH'); setConfirm(false); res.refresh(); })}/>
                    <Button secondary label="Keep appointment" onPress={() => setConfirm(false)}/>
                </> : <Button secondary label="Cancel Appointment" onPress={() => setConfirm(true)}/>}
            </>}
            {a.status === 'completed' && <Button label="Review" onPress={() => go('/review', { id })}/>}
            <Button secondary label="Re-Book" onPress={() => go('/schedule', { id: a.doctor_id })}/>
        </>}
        <Status message={res.error || action.message || (res.loading ? 'Loading…' : '')}/>
    </Screen>; }
export function Appointments() { const initial = useParam('status'), [tab, setTab] = useState(initial === 'completed' ? 'Complete' : initial === 'cancelled' ? 'Cancelled' : 'Upcoming'); const res = useFocusedResource<Appointment[]>('/api/appointments'); const list = res.data?.filter(a => states[a.status] === tab) || []; return <Screen title="All Appointments" back="/home">
        <Chips values={['Complete', 'Upcoming', 'Cancelled']} value={tab} onChange={setTab}/>
        {list.map(a => <Card key={a.id}>
            <View style={S.row}>
                <Avatar id={a.doctor_id}/>
                <View style={{ flex: 1 }}>
                    <Text style={S.text}>{a.doctor_name}</Text>
                    <Text style={S.muted}>{a.specialty}</Text>
                    <Text style={S.chipText}>{a.appointment_date} · {a.appointment_time}</Text>
                </View>
            </View>
            <Button label="Details" onPress={() => go('/appointment', { id: a.id })}/>
            {a.status === 'completed' ? <Button secondary label="Review" onPress={() => go('/review', { id: a.id })}/> : <Button secondary label="Re-Book" onPress={() => go('/schedule', { id: a.doctor_id })}/>}
        </Card>)}
        {!list.length && <Text style={S.muted}>{res.loading ? 'Loading…' : 'No appointments in this category.'}</Text>}
        <Status message={res.error}/>
        <Button label="Book Appointment" onPress={() => go('/schedule')}/>
    </Screen>; }
export function ReviewPage() { const id = useParam('id'), appointment = useFocusedResource<AppointmentDetail>(`/api/appointments/${id}`), review = useFocusedResource<Review | null>(`/api/appointments/${id}/review`); const action = useAction(), [rating, setRating] = useState('5'), [comment, setComment] = useState(''); return <Screen title="Review" back="/appointments">
        {appointment.data && <View style={S.center}>
            <Avatar id={appointment.data.doctor_id} large/>
            <Text style={S.h2}>{appointment.data.doctor_name}</Text>
            <Text style={S.muted}>{appointment.data.specialty}</Text>
        </View>}
        {review.data ? <Card>
            <Text style={S.h2}>{'★'.repeat(review.data.rating)}</Text>
            <Text style={S.text}>{review.data.comment || 'No comment'}</Text>
            <Text style={S.muted}>Review saved.</Text>
        </Card> : !review.loading && !review.error && <>
            <Text style={S.h2}>Rate your demo experience</Text>
            <Chips values={['1', '2', '3', '4', '5']} value={rating} onChange={setRating}/>
            <Text style={S.h2}>{'★'.repeat(Number(rating))}</Text>
            <Field label="Comment" multiline value={comment} onChangeText={setComment} maxLength={500}/>
            <Button label="Add Review" disabled={action.busy} onPress={() => void action.run(async () => { await api(`/api/appointments/${id}/review`, 'POST', { rating: Number(rating), comment }); review.refresh(); })}/>
        </>}
        <Status message={action.message || review.error || appointment.error}/>
        <Demo />
    </Screen>; }
