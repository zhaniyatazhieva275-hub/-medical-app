import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, ApiError, errorMessage, restoreToken, saveToken, setExpiryHandler, type Account } from './api';
interface Session {
    user: Account | null;
    loading: boolean;
    error: string;
    refresh: () => Promise<void>;
    signIn: (register: boolean, body: object) => Promise<void>;
    signOut: () => Promise<void>;
    clear: () => Promise<void>;
}
const Context = createContext<Session | null>(null);
export function AuthProvider({ children }: {
    children: ReactNode;
}) {
    const [user, setUser] = useState<Account | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const clear = useCallback(async () => {
        setUser(null);
        setError('');
        await saveToken(null);
    }, []);
    const refresh = useCallback(async () => {
        setError('');
        try {
            setUser(await api<Account>('/api/me'));
        }
        catch (err) {
            if (err instanceof ApiError && err.status === 401)
                await clear();
            else
                setError(errorMessage(err));
        }
        finally {
            setLoading(false);
        }
    }, [clear]);
    useEffect(() => {
        setExpiryHandler(() => { void clear().catch(() => { }); });
        void (async () => {
            try {
                if (await restoreToken())
                    await refresh();
            }
            catch (err) {
                setError(errorMessage(err));
            }
            finally {
                setLoading(false);
            }
        })();
        return () => setExpiryHandler(undefined);
    }, [clear, refresh]);
    async function signIn(register: boolean, body: object) {
        const result = await api<{
            token: string;
        }>(register ? '/api/register' : '/api/login', 'POST', body);
        if (!result.token)
            throw new Error('Update FastAPI to the Expo version.');
        await saveToken(result.token);
        try {
            setUser(await api<Account>('/api/me'));
            setError('');
        }
        catch (err) {
            await clear();
            throw err;
        }
    }
    async function signOut() { await api('/api/logout', 'POST'); await clear(); }
    return <Context.Provider value={{ user, loading, error, refresh, signIn, signOut, clear }}>{children}</Context.Provider>;
}
export function useAuth() {
    const context = useContext(Context);
    if (!context)
        throw new Error('AuthProvider required');
    return context;
}
