import { SalaryProvider } from '@/context/SalaryContext';
import { ThemeProvider } from '@/theme/theme-provider';
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <SalaryProvider>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        />
      </SalaryProvider>
    </ThemeProvider>
  );
}
