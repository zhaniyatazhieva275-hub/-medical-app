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
export async function api<T = unknown>(path: string, method = 'GET', body?: object, signal?: AbortSignal): Promise<T> {
    const response = await fetch(path, {
        method, credentials: 'same-origin', signal,
        headers: body ? { 'Content-Type': 'application/json' } : {},
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        if (response.status === 401 && !['/api/login', '/api/register', '/api/me'].includes(path)) {
            window.dispatchEvent(new Event('medical-session-expired'));
        }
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
