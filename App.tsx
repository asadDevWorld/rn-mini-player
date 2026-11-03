import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Library } from './src/Library';
import { MINI_HEIGHT, PlayerSheet } from './src/PlayerSheet';
import { usePlayer } from './src/usePlayer';

function Root() {
  const insets = useSafeAreaInsets();
  const player = usePlayer();
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Library current={player.index} onPlay={player.play} topInset={insets.top} bottomPad={insets.bottom + MINI_HEIGHT + 32} />
      <PlayerSheet player={player} bottomInset={insets.bottom} topInset={insets.top} />
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Root />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  screen: { flex: 1, backgroundColor: '#0B0C10' },
});
