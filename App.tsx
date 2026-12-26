import { StatusBar } from 'expo-status-bar';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { PeopleScreen } from './src/PeopleScreen';

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <PeopleScreen />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
