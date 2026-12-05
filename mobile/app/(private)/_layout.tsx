import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../../src/session';
export default function PrivateLayout() {
    const {user, loading} = useAuth();
    if (loading) return <View style={{flex:1, justifyContent:'center'}}><ActivityIndicator/></View>;
    if (!user) return <Redirect href="/login"/>;
    return <Stack screenOptions={{headerShown:false}}/>;
}
