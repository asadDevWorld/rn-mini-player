import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { MINI_PLAYER_HEIGHT, MiniPlayer } from '@asaddevworld/mini-player';
import { TRACKS, type Track } from './data';
import { Library } from './Library';
import { usePlayer } from './usePlayer';

const haptics = () =>
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);

const renderArtwork = (track: Track, variant: 'player' | 'queue') => (
  <Image
    source={{ uri: track.artwork }}
    style={StyleSheet.absoluteFill}
    contentFit="cover"
    transition={variant === 'player' ? 150 : undefined}
  />
);

function Root() {
  const insets = useSafeAreaInsets();
  const player = usePlayer();
  const upNext: Track[] = [
    ...player.queue.slice(player.index + 1),
    ...player.queue.slice(0, player.index),
  ];
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Library
        current={player.index}
        onPlay={player.play}
        topInset={insets.top}
        bottomPad={insets.bottom + MINI_PLAYER_HEIGHT + 32}
      />
      <MiniPlayer
        track={player.track}
        isPlaying={player.playing}
        position={player.position}
        duration={player.duration}
        queue={upNext}
        shuffle={player.shuffle}
        repeat={player.repeat}
        onPlayPause={player.toggle}
        onSeek={player.seek}
        onNext={player.next}
        onPrevious={player.previous}
        onShuffle={player.setShuffle}
        onRepeat={player.setRepeat}
        onQueueItemPress={(t) => player.play(TRACKS.indexOf(t))}
        renderArtwork={renderArtwork}
        haptics={haptics}
        topInset={insets.top}
        bottomInset={insets.bottom}
      />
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
