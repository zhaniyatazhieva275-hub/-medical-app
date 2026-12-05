import { useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { homeDoctors } from '../data';
import { api, dateKey, offsetDate, type Message, type Notices } from '../api';
import { Screen, S, Card, Avatar, Button, Demo, Status, Field, useParam, go, useAction, useFocusedResource } from '../ui';
export function Messages() { return <Screen title="Messages">
        <Demo />
        {homeDoctors.map(d => <Pressable key={d.id} onPress={() => go('/message', { id: d.id })}>
            <Card>
                <View style={S.row}>
                    <Avatar id={d.id}/>
                    <View style={{ flex: 1 }}>
                        <Text style={S.text}>{d.name}</Text>
                        <Text style={S.muted}>{d.specialty}</Text>
                    </View>
                    <Text style={S.h2}>›</Text>
                </View>
            </Card>
        </Pressable>)}
    </Screen>; }
export function Chat() { const id = useParam('id'), doctor = homeDoctors.find(d => d.id === id), res = useFocusedResource<Message[]>(`/api/messages/${id}`), action = useAction(), [body, setBody] = useState(''); return <Screen title={doctor?.name || 'Message'} back="/messages">
        <Demo />
        {res.data?.map(m => <View key={m.id} style={[S.card, { alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '90%', backgroundColor: m.sender === 'user' ? '#ccd7ff' : '#f1f3fa' }]}>
            <Text style={S.label}>{m.sender === 'user' ? 'You' : 'Automated demo'}</Text>
            <Text style={S.text}>{m.body}</Text>
            <Text style={S.muted}>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>)}
        <Status message={res.error || action.message}/>
        <Field label="Test message" value={body} onChangeText={setBody} multiline maxLength={500}/>
        <Button label="Send" disabled={!doctor || !body.trim() || action.busy} onPress={() => void action.run(async () => { await api(`/api/messages/${id}`, 'POST', { body: body.trim() }); setBody(''); res.refresh(); })}/>
    </Screen>; }
function dayLabel(t: number) { const d = dateKey(new Date(t)); return d === dateKey() ? 'Today' : d === dateKey(offsetDate(-1)) ? 'Yesterday' : d; }
export function Notifications() { const res = useFocusedResource<Notices>('/api/notifications'), action = useAction(), items = res.data?.items || []; return <Screen title="Notification" back="/home">
        <View style={S.row}>
            <Text style={[S.text, { flex: 1 }]}>{res.data?.unread || 0} unread</Text>
            <Button secondary label="Mark all" disabled={action.busy || !res.data?.unread} onPress={() => void action.run(async () => { await api('/api/notifications/read-all', 'PATCH'); res.refresh(); })}/>
        </View>
        {items.map((n, i) => <View key={n.id} style={{ gap: 9 }}>
            {(!i || dayLabel(items[i - 1].created_at) !== dayLabel(n.created_at)) && <Text style={S.h2}>{dayLabel(n.created_at)}</Text>}
            <Pressable disabled={action.busy} onPress={() => void action.run(async () => { await api(`/api/notifications/${n.id}/read`, 'PATCH'); go(n.kind === 'message' ? '/message' : '/appointment', { id: n.target_id }); })}>
                <View style={[S.card, { backgroundColor: n.is_read ? '#f4f5fa' : '#ccd7ff' }]}>
                    <Text style={S.label}>{n.is_read ? '' : '● '}{n.title}</Text>
                    <Text style={S.text}>{n.body}</Text>
                    <Text style={S.muted}>{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
            </Pressable>
        </View>)}
        {!items.length && <Text style={S.muted}>{res.loading ? 'Loading…' : 'No notifications yet.'}</Text>}
        <Status message={res.error || action.message}/>
    </Screen>; }
