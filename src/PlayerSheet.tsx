import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { formatTime, type Track } from './data';
import type { Player } from './usePlayer';

const { width: W, height: H } = Dimensions.get('window');
export const MINI_HEIGHT = 64;
const SPRING = { damping: 26, stiffness: 240, mass: 1 };
const MINI_ART = 44;
const FULL_ART = W - 64;

interface Props {
  player: Player;
  bottomInset: number;
  topInset: number;
}

/** A bar that expands into a full player. One progress value drives every piece. */
export function PlayerSheet({ player, bottomInset, topInset }: Props) {
  const { track } = player;
  const expand = useSharedValue(0);
  const start = useSharedValue(0);
  const fullHeight = H;
  const miniBottom = bottomInset + 8;
  const miniY = H - MINI_HEIGHT - miniBottom;

  const haptic = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);

  const pan = usePanGesture({
    activeOffsetY: [-10, 10],
    onBegin: () => {
      'worklet';
      start.value = expand.value;
    },
    onUpdate: (e) => {
      'worklet';
      expand.value = Math.min(1, Math.max(0, start.value - e.translationY / (fullHeight - MINI_HEIGHT)));
    },
    onDeactivate: (e) => {
      'worklet';
      const target = e.velocityY < -500 ? 1 : e.velocityY > 500 ? 0 : expand.value > 0.5 ? 1 : 0;
      if (target !== Math.round(start.value)) {
        runOnJS(haptic)();
      }
      expand.value = withSpring(target, SPRING);
    },
  });

  const open = () => {
    haptic();
    expand.value = withSpring(1, SPRING);
  };
  const close = () => {
    haptic();
    expand.value = withSpring(0, SPRING);
  };

  const sheet = useAnimatedStyle(() => ({
    top: interpolate(expand.value, [0, 1], [miniY, 0]),
    height: interpolate(expand.value, [0, 1], [MINI_HEIGHT, fullHeight]),
    marginHorizontal: interpolate(expand.value, [0, 1], [12, 0]),
    borderRadius: interpolate(expand.value, [0, 1], [18, 0]),
  }));
  const art = useAnimatedStyle(() => ({
    width: interpolate(expand.value, [0, 1], [MINI_ART, FULL_ART]),
    height: interpolate(expand.value, [0, 1], [MINI_ART, FULL_ART]),
    left: interpolate(expand.value, [0, 1], [10, 32]),
    top: interpolate(expand.value, [0, 1], [10, topInset + 70]),
    borderRadius: interpolate(expand.value, [0, 1], [8, 20]),
  }));
  const mini = useAnimatedStyle(() => ({
    opacity: interpolate(expand.value, [0, 0.25], [1, 0], Extrapolation.CLAMP),
  }));
  const full = useAnimatedStyle(() => ({
    opacity: interpolate(expand.value, [0.6, 1], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(expand.value, [0.6, 1], [40, 0], Extrapolation.CLAMP) }],
  }));
  const miniPointer = useDerivedValue(() => (expand.value < 0.5 ? 'auto' : 'none') as 'auto' | 'none');
  const miniProps = useAnimatedStyle(() => ({ pointerEvents: miniPointer.value }));
  const fullProps = useAnimatedStyle(() => ({ pointerEvents: expand.value > 0.5 ? 'auto' : 'none' }));

  if (!track) {
    return null;
  }

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.sheet, sheet]}>
        <LinearGradient colors={[track.tint, '#0B0C10']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
        <Animated.View style={[styles.miniProgressTrack, mini]}>
          <ProgressFill progress={player.progress} color="#FFFFFF" />
        </Animated.View>
        <Animated.View style={[styles.miniRow, mini, miniProps]}>
          <Pressable style={styles.miniTap} onPress={open} accessibilityRole="button" accessibilityLabel="Open player">
            <View>
              <Text style={styles.miniTitle} numberOfLines={1}>{track.title}</Text>
              <Text style={styles.miniArtist} numberOfLines={1}>{track.artist}</Text>
            </View>
          </Pressable>
          <Pressable onPress={player.toggle} style={styles.miniButton} accessibilityRole="button" accessibilityLabel={player.playing ? 'Pause' : 'Play'}>
            <Text style={styles.miniGlyph}>{player.playing ? '❚❚' : '▶'}</Text>
          </Pressable>
          <Pressable onPress={player.next} style={styles.miniButton} accessibilityRole="button" accessibilityLabel="Next">
            <Text style={styles.miniGlyph}>{'⏭\uFE0E'}</Text>
          </Pressable>
        </Animated.View>
        <Animated.View style={[styles.full, { paddingTop: topInset + 16, paddingBottom: bottomInset + 16 }, full, fullProps]}>
          <Pressable onPress={close} style={styles.chevron} accessibilityRole="button" accessibilityLabel="Collapse player">
            <Text style={styles.chevronText}>⌄</Text>
          </Pressable>
          <View style={{ height: FULL_ART + 54 }} />
          <View style={styles.titles}>
            <Text style={styles.fullTitle} numberOfLines={1}>{track.title}</Text>
            <Text style={styles.fullArtist} numberOfLines={1}>{`${track.artist} · ${track.album}`}</Text>
          </View>
          <Scrubber player={player} />
          <View style={styles.transport}>
            <Toggle label="⇄" active={player.shuffle} onPress={() => player.setShuffle(!player.shuffle)} a11y="Shuffle" />
            <Pressable onPress={player.previous} style={styles.transportButton} accessibilityRole="button" accessibilityLabel="Previous">
              <Text style={styles.transportGlyph}>{'⏮\uFE0E'}</Text>
            </Pressable>
            <Pressable onPress={player.toggle} style={styles.playButton} accessibilityRole="button" accessibilityLabel={player.playing ? 'Pause' : 'Play'}>
              <Text style={styles.playGlyph}>{player.playing ? '❚❚' : '▶'}</Text>
            </Pressable>
            <Pressable onPress={player.next} style={styles.transportButton} accessibilityRole="button" accessibilityLabel="Next">
              <Text style={styles.transportGlyph}>{'⏭\uFE0E'}</Text>
            </Pressable>
            <Toggle label="↻" active={player.repeat} onPress={() => player.setRepeat(!player.repeat)} a11y="Repeat" />
          </View>
          <Queue player={player} />
        </Animated.View>
        <Animated.View style={[styles.art, art]} pointerEvents="none">
          <Image source={{ uri: track.art }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

function ProgressFill({ progress, color }: { progress: Player['progress']; color: string }) {
  const style = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  return <Animated.View style={[styles.progressFill, { backgroundColor: color }, style]} />;
}

function Scrubber({ player }: { player: Player }) {
  const width = W - 64;
  const dragging = useSharedValue(false);
  const dragFraction = useSharedValue(0);
  const seek = (f: number) => player.seek(f);
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    onBegin: (e) => {
      'worklet';
      dragging.value = true;
      dragFraction.value = Math.min(1, Math.max(0, e.x / width));
    },
    onUpdate: (e) => {
      'worklet';
      dragFraction.value = Math.min(1, Math.max(0, e.x / width));
    },
    onFinalize: () => {
      'worklet';
      dragging.value = false;
      runOnJS(seek)(dragFraction.value);
    },
  });
  const fill = useAnimatedStyle(() => ({ width: (dragging.value ? dragFraction.value : player.progress.value) * width }));
  const thumb = useAnimatedStyle(() => ({
    transform: [{ translateX: (dragging.value ? dragFraction.value : player.progress.value) * width - 8 }, { scale: dragging.value ? 1.4 : 1 }],
  }));
  return (
    <View style={styles.scrubber}>
      <GestureDetector gesture={pan}>
        <View style={styles.scrubTrackHit}>
          <View style={styles.scrubTrack} />
          <Animated.View style={[styles.scrubFill, fill]} />
          <Animated.View style={[styles.scrubThumb, thumb]} />
        </View>
      </GestureDetector>
      <View style={styles.times}>
        <Text style={styles.time}>{formatTime(player.position)}</Text>
        <Text style={styles.time}>{`-${formatTime(Math.max(0, player.duration - player.position))}`}</Text>
      </View>
    </View>
  );
}

function Toggle({ label, active, onPress, a11y }: { label: string; active: boolean; onPress: () => void; a11y: string }) {
  return (
    <Pressable onPress={onPress} style={styles.toggle} accessibilityRole="switch" accessibilityState={{ checked: active }} accessibilityLabel={a11y}>
      <Text style={[styles.toggleText, active && styles.toggleActive]}>{label}</Text>
    </Pressable>
  );
}

function Queue({ player }: { player: Player }) {
  const upcoming: Track[] = [...player.queue.slice(player.index + 1), ...player.queue.slice(0, player.index)];
  return (
    <View style={styles.queue}>
      <Text style={styles.queueTitle}>Up next</Text>
      {upcoming.slice(0, 3).map((t) => (
        <Pressable key={t.id} onPress={() => player.play(player.queue.indexOf(t))} style={styles.queueRow}>
          <Image source={{ uri: t.art }} style={styles.queueArt} contentFit="cover" />
          <View style={styles.queueText}>
            <Text style={styles.queueSong} numberOfLines={1}>{t.title}</Text>
            <Text style={styles.queueArtist} numberOfLines={1}>{t.artist}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, overflow: 'hidden', backgroundColor: '#15171D', shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: -4 } },
  miniProgressTrack: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: 'rgba(255,255,255,0.15)' },
  progressFill: { height: '100%' },
  miniRow: { position: 'absolute', top: 0, left: 0, right: 0, height: MINI_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingLeft: MINI_ART + 22, paddingRight: 8 },
  miniTap: { flex: 1, height: '100%', justifyContent: 'center' },
  miniTitle: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  miniArtist: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 1 },
  miniButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  miniGlyph: { color: '#FFFFFF', fontSize: 18 },
  full: { flex: 1, paddingHorizontal: 32 },
  chevron: { alignSelf: 'center', width: 44, height: 28, alignItems: 'center', justifyContent: 'center' },
  chevronText: { color: 'rgba(255,255,255,0.8)', fontSize: 26, lineHeight: 28 },
  art: { position: 'absolute', overflow: 'hidden', backgroundColor: '#1C1F26', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } },
  titles: { marginTop: 4 },
  fullTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', letterSpacing: -0.3 },
  fullArtist: { color: 'rgba(255,255,255,0.7)', fontSize: 15, marginTop: 4 },
  scrubber: { marginTop: 22 },
  scrubTrackHit: { height: 28, justifyContent: 'center' },
  scrubTrack: { position: 'absolute', left: 0, right: 0, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)' },
  scrubFill: { position: 'absolute', left: 0, height: 4, borderRadius: 2, backgroundColor: '#FFFFFF' },
  scrubThumb: { position: 'absolute', width: 16, height: 16, borderRadius: 8, backgroundColor: '#FFFFFF' },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  time: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontVariant: ['tabular-nums'] },
  transport: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22 },
  transportButton: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  transportGlyph: { color: '#FFFFFF', fontSize: 28 },
  playButton: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  playGlyph: { color: '#0B0C10', fontSize: 26, fontWeight: '800' },
  toggle: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  toggleText: { color: 'rgba(255,255,255,0.5)', fontSize: 22 },
  toggleActive: { color: '#FFFFFF' },
  queue: { marginTop: 26 },
  queueTitle: { color: 'rgba(255,255,255,0.6)', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  queueRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  queueArt: { width: 40, height: 40, borderRadius: 8, backgroundColor: '#1C1F26' },
  queueText: { flex: 1 },
  queueSong: { color: '#FFFFFF', fontWeight: '600' },
  queueArtist: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
});
