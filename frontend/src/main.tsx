import { createRoot } from 'react-dom/client';
import { HashRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './session';
import { Splash, Welcome, Auth } from './pages/Auth';
import { Home, Doctors, DoctorProfile, FavoritesPage } from './pages/Doctors';
import { Schedule, AppointmentDetails, Appointments, ReviewPage } from './pages/Appointments';
import { Messages, Chat, Notifications } from './pages/Communication';
import { Profile, EditProfile, Privacy, Settings, NotificationSettings, PasswordManager, DeleteAccount, PaymentPage, HelpCenter } from './pages/Account';
import './style.css';
function Protected() {
    const { user, loading, error, refresh } = useAuth();
    if (loading)
        return <main className="home-screen">
        <p className="catalog-loading">Loading session…</p>
    </main>;
    if (error)
        return <main className="home-screen">
        <p className="catalog-loading">{error}</p>
        <button className="primary-button" onClick={() => void refresh()}>Retry</button>
    </main>;
    return user ? <Outlet /> : <Navigate to="/login" replace/>;
}
function App() {
    const { refresh } = useAuth();
    const location = useLocation();
    return <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Splash />}/>
        <Route path="/welcome" element={<Welcome />}/>
        <Route path="/login" element={<Auth onLogin={refresh}/>}/>
        <Route path="/register" element={<Auth register onLogin={refresh}/>}/>
        <Route element={<Protected />}>
            <Route path="/home" element={<Home />}/>
            <Route path="/doctors" element={<Doctors />}/>
            <Route path="/doctor/:id" element={<DoctorProfile />}/>
            <Route path="/favorites" element={<FavoritesPage />}/>
            <Route path="/schedule/:id?/:day?" element={<Schedule />}/>
            <Route path="/appointment/:id" element={<AppointmentDetails />}/>
            <Route path="/appointments/:status?" element={<Appointments />}/>
            <Route path="/review/:id" element={<ReviewPage />}/>
            <Route path="/messages" element={<Messages />}/>
            <Route path="/message/:id" element={<Chat />}/>
            <Route path="/notifications" element={<Notifications />}/>
            <Route path="/account" element={<Profile />}/>
            <Route path="/edit-profile" element={<EditProfile />}/>
            <Route path="/privacy" element={<Privacy />}/>
            <Route path="/settings" element={<Settings />}/>
            <Route path="/notification-settings" element={<NotificationSettings />}/>
            <Route path="/password-manager" element={<PasswordManager />}/>
            <Route path="/delete-account" element={<DeleteAccount />}/>
            <Route path="/payment/:id?" element={<PaymentPage />}/>
            <Route path="/help" element={<HelpCenter />}/>
        </Route>
        <Route path="*" element={<Navigate to="/welcome" replace/>}/>
    </Routes>;
}
const root = document.getElementById('app');
if (!root)
    throw new Error('Missing app root');
createRoot(root).render(<HashRouter>
        <AuthProvider>
            <App />
        </AuthProvider>
    </HashRouter>);
