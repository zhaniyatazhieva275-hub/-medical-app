import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, ApiError, errorMessage, type Account } from './api';
interface Session {
    user: Account | null;
    loading: boolean;
    error: string;
    refresh: () => Promise<void>;
    clear: () => void;
}
const AuthContext = createContext<Session | null>(null);
export function AuthProvider({ children }: {
    children: ReactNode;
}) {
    const [user, setUser] = useState<Account | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const refresh = useCallback(async () => {
        setError('');
        try {
            setUser(await api<Account>('/api/me'));
        }
        catch (err) {
            setUser(null);
            if (!(err instanceof ApiError && err.status === 401))
                setError(errorMessage(err));
        }
        finally {
            setLoading(false);
        }
    }, []);
    const clear = useCallback(() => { setUser(null); setError(''); }, []);
    useEffect(() => { void refresh(); }, [refresh]);
    useEffect(() => { window.addEventListener('medical-session-expired', clear); return () => window.removeEventListener('medical-session-expired', clear); }, [clear]);
    return <AuthContext.Provider value={{ user, loading, error, refresh, clear }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const context = useContext(AuthContext); if (!context)
    throw new Error('AuthProvider required'); return context; }
