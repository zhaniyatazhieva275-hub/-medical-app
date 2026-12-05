import { useCallback, useState, type ReactNode } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, Image, StyleSheet, KeyboardAvoidingView, Platform, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, usePathname, useFocusEffect, useLocalSearchParams, type Href } from 'expo-router';
import { api, errorMessage, useResource, type Favorites } from './api';
import { type HomeDoctor } from './data';
export const BLUE = '#245cf4';
export const S = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#fff' }, body: { padding: 22, gap: 16, paddingBottom: 32 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, gap: 12 },
    title: { fontSize: 25, fontWeight: '700', color: BLUE, flex: 1 }, h2: { fontSize: 20, fontWeight: '700', color: BLUE },
    text: { fontSize: 15, color: '#263353', lineHeight: 21 }, muted: { fontSize: 13, color: '#697597', lineHeight: 19 },
    label: { fontSize: 14, fontWeight: '600', color: '#27375c' }, row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, card: { backgroundColor: '#e9eeff', borderRadius: 20, padding: 15, gap: 9 },
    button: { borderRadius: 24, backgroundColor: BLUE, paddingVertical: 13, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
    buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 }, outline: { backgroundColor: '#e4eaff' }, outlineText: { color: BLUE },
    field: { backgroundColor: '#edf0ff', borderRadius: 17, paddingHorizontal: 15, paddingVertical: 13, color: '#263353', fontSize: 16, minHeight: 48 },
    avatar: { width: 87, height: 87, borderRadius: 44, backgroundColor: '#ccd7ff' }, nav: { flexDirection: 'row', backgroundColor: BLUE, borderRadius: 29, marginHorizontal: 17, marginBottom: 7, paddingVertical: 8, justifyContent: 'space-around' },
    navItem: { alignItems: 'center', paddingVertical: 4, paddingHorizontal: 5, gap: 2 }, navText: { color: 'white', fontSize: 10, fontWeight: '600' },
    warning: { fontSize: 12, color: '#59688f', lineHeight: 18, backgroundColor: '#f3f5ff', borderRadius: 12, padding: 11 },
    error: { fontSize: 14, color: '#b33434' }, chip: { backgroundColor: '#e4eaff', borderRadius: 18, paddingHorizontal: 12, paddingVertical: 9 },
    chipOn: { backgroundColor: BLUE }, chipText: { color: BLUE, fontWeight: '600', fontSize: 13 }, chipTextOn: { color: 'white' },
    center: { alignItems: 'center', justifyContent: 'center', gap: 14 }, brand: { width: 116, height: 116, resizeMode: 'contain' },
});
export function go(path: string, params?: Record<string, string>, replace = false) {
    const href = (params ? { pathname: path, params } : path) as Href;
    if (replace)
        router.replace(href);
    else
        router.push(href);
}
export function useParam(name: string) { const params = useLocalSearchParams(); const v = params[name]; return Array.isArray(v) ? v[0] : v || ''; }
export function Button({ label, onPress, secondary = false, disabled = false }: {
    label: string;
    onPress: () => void;
    secondary?: boolean;
    disabled?: boolean;
}) {
    return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [S.button, secondary && S.outline, (disabled || pressed) && { opacity: .55 }]}>
        <Text style={[S.buttonText, secondary && S.outlineText]}>{label}</Text>
    </Pressable>;
}
export function Chips({ values, value, onChange }: {
    values: string[];
    value: string;
    onChange: (v: string) => void;
}) {
    return <View style={S.wrap}>{values.map(v => <Pressable key={v} accessibilityRole="button" accessibilityState={{ selected: v === value }} onPress={() => onChange(v)} style={[S.chip, v === value && S.chipOn]}>
            <Text style={[S.chipText, v === value && S.chipTextOn]}>{v}</Text>
        </Pressable>)}</View>;
}
export function Field({ label, ...props }: TextInputProps & {
    label: string;
}) {
    return <View style={{ gap: 6 }}>
        <Text style={S.label}>{label}</Text>
        <TextInput placeholderTextColor="#7884a4" autoCapitalize="none" {...props} style={[S.field, props.multiline && { minHeight: 90, textAlignVertical: 'top' }, props.style]}/>
    </View>;
}
export function Password({ label, value, onChangeText }: {
    label: string;
    value: string;
    onChangeText: (v: string) => void;
}) {
    const [visible, setVisible] = useState(false);
    return <View style={{ gap: 6 }}>
        <Field label={label} value={value} onChangeText={onChangeText} secureTextEntry={!visible} autoCorrect={false}/>
        <Pressable onPress={() => setVisible(!visible)}>
            <Text style={S.chipText}>{visible ? 'Hide password' : 'Show password'}</Text>
        </Pressable>
    </View>;
}
export function Status({ message }: {
    message?: string;
}) { return message ? <Text accessibilityLiveRegion="polite" style={S.error}>{message}</Text> : null; }
export function Demo() { return <Text style={S.warning}>Educational demo · Fictional doctors and services. Use test information only. No real medical consultation or payment.</Text>; }
export function Card({ children }: {
    children: ReactNode;
}) { return <View style={S.card}>{children}</View>; }
export function Nav() { const path = usePathname(); return <View style={S.nav}>{[['⌂', 'Home', '/home'], ['✉', 'Messages', '/messages'], ['◉', 'Profile', '/account'], ['▦', 'Appointments', '/appointments']].map(([icon, label, to]) => <Pressable key={to} accessibilityRole="button" accessibilityState={{ selected: path === to }} onPress={() => { if (path !== to)
    go(to, undefined, true); }} style={[S.navItem, path === to && { backgroundColor: '#4674f8', borderRadius: 15 }]}>
            <Text style={{ color: '#fff', fontSize: 23 }}>{icon}</Text>
            <Text style={S.navText}>{label}</Text>
        </Pressable>)}</View>; }
export function Screen({ title, back, nav = true, children }: {
    title: string;
    back?: string;
    nav?: boolean;
    children: ReactNode;
}) {
    return <SafeAreaView style={S.safe}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={S.header}>
                {back && <Pressable accessibilityLabel="Back" onPress={() => go(back, undefined, true)}>
                    <Text style={{ color: BLUE, fontSize: 34 }}>‹</Text>
                </Pressable>}
                <Text style={S.title}>{title}</Text>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={S.body}>{children}</ScrollView>
            {nav && <Nav />}
        </KeyboardAvoidingView>
    </SafeAreaView>;
}
const images: Record<string, number> = { olivia: require('../assets/olivia.webp'), alex: require('../assets/alex.webp'), sophia: require('../assets/sophia.webp'), michael: require('../assets/michael.webp') };
export function Avatar({ id, large = false }: {
    id: string;
    large?: boolean;
}) { return <Image accessibilityLabel="Illustrated doctor avatar" source={images[id] || images.olivia} style={[S.avatar, large && { width: 130, height: 130, borderRadius: 65 }]}/>; }
export function Brand() { return <View style={S.center}>
        <Image source={require('../assets/logo.png')} style={S.brand}/>
        <Text style={{ fontSize: 35, color: BLUE, fontWeight: '700' }}>medical-app</Text>
        <Text style={S.muted}>Dermatology Center</Text>
    </View>; }
export function Menu({ label, to }: {
    label: string;
    to: string;
}) { return <Pressable style={[S.card, S.row]} onPress={() => go(to)}>
        <Text style={[S.text, { flex: 1, fontWeight: '600' }]}>{label}</Text>
        <Text style={S.h2}>›</Text>
    </Pressable>; }
export function useAction() { const [busy, setBusy] = useState(false), [message, setMessage] = useState(''); async function run(action: () => Promise<void>) { if (busy)
    return; setBusy(true); setMessage(''); try {
    await action();
}
catch (err) {
    setMessage(errorMessage(err));
}
finally {
    setBusy(false);
} } return { busy, message, setMessage, run }; }
export function useFocusedResource<T>(path: string) { const res = useResource<T>(path); const refresh = res.refresh; useFocusEffect(useCallback(() => { refresh(); }, [refresh])); return res; }
export function useFavorites() { const res = useFocusedResource<Favorites>('/api/favorites'); const action = useAction(); function toggle(id: string, kind: keyof Favorites) { if (!res.data)
    return; void action.run(async () => { await api(`/api/favorites/${kind}/${id}`, 'PUT', { saved: !res.data?.[kind].includes(id) }); res.refresh(); }); } return { ...res, ...action, toggle }; }
export type FavoriteState = ReturnType<typeof useFavorites>;
export function DoctorCard({ doctor, favorites, kind = 'doctors' }: {
    doctor: HomeDoctor;
    favorites: FavoriteState;
    kind?: keyof Favorites;
}) {
    const saved = favorites.data?.[kind].includes(doctor.id);
    return <Card>
        <View style={S.row}>
            <Avatar id={doctor.id}/>
            <View style={{ flex: 1, gap: 5 }}>
                <Text style={[S.text, { fontWeight: '700' }]}>{doctor.name}</Text>
                <Text style={S.muted}>{doctor.specialty}</Text>
                <Text style={S.chipText}>★ {doctor.rating} · {doctor.gender}</Text>
            </View>
            <Pressable disabled={favorites.busy || !favorites.data} accessibilityLabel={saved ? 'Remove favorite' : 'Add favorite'} onPress={() => favorites.toggle(doctor.id, kind)}>
                <Text style={{ fontSize: 27, color: BLUE }}>{saved ? '♥' : '♡'}</Text>
            </Pressable>
        </View>
        <Button label="Info" onPress={() => go('/doctor', { id: doctor.id })} secondary/>
    </Card>;
}
