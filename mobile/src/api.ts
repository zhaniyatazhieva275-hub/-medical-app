import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect, useState } from 'react';
export interface Account {
    id: string;
    name: string;
    email: string;
    phone: string;
    birth: string;
    notifications: number;
}
export interface Appointment {
    id: string;
    doctor_id: string;
    doctor_name: string;
    specialty: string;
    appointment_date: string;
    appointment_time: string;
    status: 'upcoming' | 'completed' | 'cancelled';
}
export interface AppointmentDetail extends Appointment {
    booking_for: string;
    patient_name: string;
    age: number | null;
    gender: string;
    note: string;
}
export interface Favorites {
    doctors: string[];
    services: string[];
}
export interface Slot {
    time: string;
    available: boolean;
}
export interface Review {
    rating: number;
    comment: string;
    created_at: number;
}
export interface Message {
    id: string;
    sender: 'user' | 'demo';
    body: string;
    created_at: number;
}
export interface Notice {
    id: string;
    kind: string;
    title: string;
    body: string;
    target_id: string;
    created_at: number;
    is_read: number;
}
export interface Notices {
    items: Notice[];
    unread: number;
}
export interface Payment extends Omit<Appointment, 'specialty'> {
    price: number;
    paid: boolean;
    payment_id: string | null;
}
export class ApiError extends Error {
    constructor(public status: number, message: string) { super(message); }
}
const host = Constants.expoConfig?.hostUri?.split(':')[0];
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ||
    (Platform.OS === 'web' ? 'http://127.0.0.1:8000' :
        `http://${host || (Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1')}:8000`)).replace(/\/$/, '');
const TOKEN_KEY = 'medical_demo_session';
let token: string | null = null;
let onExpired: (() => void) | undefined;
export function setExpiryHandler(handler?: () => void) { onExpired = handler; }
export async function restoreToken() {
    if (Platform.OS !== 'web')
        token = await SecureStore.getItemAsync(TOKEN_KEY);
    return token;
}
export async function saveToken(value: string | null) {
    token = value;
    if (Platform.OS !== 'web') {
        if (value)
            await SecureStore.setItemAsync(TOKEN_KEY, value);
        else
            await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
}
export async function api<T = unknown>(path: string, method = 'GET', body?: object, signal?: AbortSignal): Promise<T> {
    const headers: Record<string, string> = { 'X-Medical-Client': 'expo' };
    if (body)
        headers['Content-Type'] = 'application/json';
    if (token)
        headers.Authorization = `Bearer ${token}`;
    let response: Response;
    try {
        response = await fetch(`${API_URL}${path}`, { method, headers, credentials: 'omit', signal,
            body: body ? JSON.stringify(body) : undefined });
    }
    catch (error) {
        if (signal?.aborted)
            throw error;
        throw new Error(`Cannot reach FastAPI at ${API_URL}. Check server and Wi-Fi.`);
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        if (response.status === 401 && !['/api/login', '/api/register'].includes(path))
            onExpired?.();
        throw new ApiError(response.status, typeof data?.detail === 'string' ? data.detail : 'Request failed. Check your values.');
    }
    return data as T;
}
export function errorMessage(error: unknown) { return error instanceof Error ? error.message : 'Request failed.'; }
export function useResource<T>(path: string) {
    const [state, setState] = useState<{
        path: string;
        data?: T;
        error?: string;
        loading: boolean;
    }>({ path, loading: true });
    const [version, setVersion] = useState(0);
    const refresh = useCallback(() => setVersion(v => v + 1), []);
    useEffect(() => {
        const controller = new AbortController();
        setState({ path, loading: true });
        api<T>(path, 'GET', undefined, controller.signal).then(data => {
            if (!controller.signal.aborted)
                setState({ path, data, loading: false });
        }).catch(error => {
            if (controller.signal.aborted)
                return;
            setState({ path, error: errorMessage(error), loading: false });
        });
        return () => controller.abort();
    }, [path, version]);
    return { ...(state.path === path ? state : { data: undefined, error: undefined, loading: true }), refresh };
}
export function dateKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function offsetDate(offset: number, start = new Date()) { const day = new Date(start); day.setDate(day.getDate() + offset); return day; }
