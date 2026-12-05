import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, dateKey } from '../api';
import { formValues, useAction } from '../components';
function Brand() {
    return <div className="brand">
        <img className="logo" src="/assets/logo.png" alt="Medical cross"/>
        <h1>medical-app</h1>
        <p>Dermatology Center</p>
    </div>;
}
export function Splash() {
    const navigate = useNavigate();
    useEffect(() => { const timer = window.setTimeout(() => navigate('/welcome', { replace: true }), 1800); return () => window.clearTimeout(timer); }, [navigate]);
    return <main className="splash">
        <Brand />
        <Link className="splash-skip" to="/welcome">Continue</Link>
    </main>;
}
export function Welcome() {
    return <main className="welcome">
        <div className="welcome-brand">
            <Brand />
        </div>
        <section className="welcome-actions">
            <p className="welcome-description">Find dermatology specialists and plan your next appointment in our educational demo.</p>
            <Link className="primary-button" to="/login">Log In</Link>
            <Link className="secondary-button" to="/register">Sign Up</Link>
        </section>
    </main>;
}
export function Auth({ register = false, onLogin }: {
    register?: boolean;
    onLogin: () => Promise<void>;
}) {
    const navigate = useNavigate();
    const [visible, setVisible] = useState(false);
    const action = useAction();
    return <main className={`auth-screen ${register ? 'register-screen' : ''}`}>
        <header className="auth-header">
            <Link className="back-link" to="/welcome">‹</Link>
            <h1>{register ? 'New Account' : 'Hello!'}</h1>
        </header>
        <section className="auth-intro">
            <h2>{register ? 'Sign Up' : 'Welcome Back'}</h2>
            <p className="demo-notice">Educational demo. Use fictional information and a unique demo password.</p>
        </section>
        <form className="auth-form" onSubmit={event => { const data = formValues(event); void action.run(async () => { await api(register ? '/api/register' : '/api/login', 'POST', data); await onLogin(); navigate('/home', { replace: true }); }); }}>
            {register ? <>
                <label htmlFor="name">Full Name</label>
                <input id="name" name="name" required minLength={2} maxLength={100} placeholder="Demo Student"/>
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" required maxLength={254} placeholder="demo@example.com"/>
                <label htmlFor="phone">Mobile Number</label>
                <input id="phone" name="phone" type="tel" maxLength={25}/>
                <label htmlFor="birth">Date Of Birth</label>
                <input id="birth" name="birth" type="date" max={dateKey()}/>
            </> : <>
                <label htmlFor="identifier">Email or Mobile Number</label>
                <input id="identifier" name="identifier" required maxLength={254} autoComplete="username"/>
            </>}
            <label htmlFor="password">Password</label>
            <div className="password-field">
                <input id="password" name="password" type={visible ? 'text' : 'password'} required minLength={register ? 8 : 1} maxLength={128} autoComplete={register ? 'new-password' : 'current-password'}/>
                <button type="button" className="password-toggle" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(v => !v)}>{visible ? 'Hide' : 'Show'}</button>
            </div>
            {!register && <button type="button" className="text-button forgot-password" onClick={() => action.setMessage('Password recovery is not available in this educational demo.')}>Forgot Password?</button>}
            <button className="primary-button" disabled={action.busy}>{register ? 'Sign Up' : 'Log In'}</button>
            <p className="stage-message" role="status">{action.message}</p>
        </form>
        <p className="auth-footer">
            {register ? 'Already have an account?' : 'Don’t have an account?'} 
            <Link className="text-link" to={register ? '/login' : '/register'}>{register ? 'Log In' : 'Sign Up'}</Link>
        </p>
    </main>;
}
