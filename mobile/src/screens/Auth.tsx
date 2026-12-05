import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../session';
import { Brand, Button, Demo, Field, Password, Screen, Status, S, BLUE, go, useAction } from '../ui';
export function Splash() { const { user, loading } = useAuth(); useEffect(() => { if (loading)
    return; const timer = setTimeout(() => go(user ? '/home' : '/welcome', undefined, true), 1200); return () => clearTimeout(timer); }, [loading, user]); return <SafeAreaView style={[S.safe, S.center, { backgroundColor: '#e4eaff' }]}>
        <Brand />
        <ActivityIndicator color={BLUE}/>
    </SafeAreaView>; }
export function Welcome() { return <Screen title="" nav={false}>
        <View style={{ paddingVertical: 56 }}>
            <Brand />
        </View>
        <Text style={[S.text, { textAlign: 'center' }]}>Find dermatology specialists and plan a demo appointment.</Text>
        <Button label="Log In" onPress={() => go('/login')}/>
        <Button label="Sign Up" secondary onPress={() => go('/register')}/>
        <Demo />
    </Screen>; }
function AuthForm({ register }: {
    register: boolean;
}) { const auth = useAuth(), action = useAction(); const [name, setName] = useState(''), [email, setEmail] = useState(''), [phone, setPhone] = useState(''), [birth, setBirth] = useState(''), [identifier, setIdentifier] = useState(''), [password, setPassword] = useState(''); return <Screen title={register ? 'New Account' : 'Hello!'} nav={false} back="/welcome">
        <Text style={S.h2}>{register ? 'Sign Up' : 'Welcome Back'}</Text>
        <Demo />
        {register ? <>
            <Field label="Full Name" value={name} onChangeText={setName} placeholder="Demo Student"/>
            <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="demo@example.test"/>
            <Field label="Mobile Number (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad"/>
            <Field label="Date of Birth (optional)" value={birth} onChangeText={setBirth} placeholder="YYYY-MM-DD"/>
        </> : <Field label="Email or Mobile Number" value={identifier} onChangeText={setIdentifier} autoCorrect={false}/>}
        <Password label="Password" value={password} onChangeText={setPassword}/>
        {!register && <Button secondary label="Forgot Password?" onPress={() => action.setMessage('Password recovery is unavailable in this demo.')}/>}
        <Status message={action.message || auth.error}/>
        <Button label={register ? 'Sign Up' : 'Log In'} disabled={action.busy || !password || !(register ? name && email : identifier)} onPress={() => void action.run(async () => { await auth.signIn(register, register ? { name, email, phone, birth, password } : { identifier, password }); go('/home', undefined, true); })}/>
        <Button secondary label={register ? 'Already have an account? Log In' : 'Create an account'} onPress={() => go(register ? '/login' : '/register', undefined, true)}/>
    </Screen>; }
export function Login() { return <AuthForm register={false}/>; }
export function Register() { return <AuthForm register/>; }
