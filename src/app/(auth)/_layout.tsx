import { Stack } from 'expo-router';
import { theme } from '../../theme';

export default function AuthGroupLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.cream },
      }}
    />
  );
}
