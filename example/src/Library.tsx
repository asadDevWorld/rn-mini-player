import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { TRACKS, type Track } from './data';

interface Props {
  current: number;
  onPlay: (index: number) => void;
  topInset: number;
  bottomPad: number;
}

export function Library({ current, onPlay, topInset, bottomPad }: Props) {
  const albums = TRACKS.filter(
    (t, i) => TRACKS.findIndex((o) => o.album === t.album) === i
  );
  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingTop: topInset + 16, paddingBottom: bottomPad },
      ]}
    >
      <Text style={styles.title}>Library</Text>
      <Text style={styles.section}>Albums</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.albums}
      >
        {albums.map((t) => (
          <Pressable
            key={t.album}
            onPress={() => onPlay(TRACKS.indexOf(t))}
            style={styles.album}
          >
            <Image
              source={{ uri: t.artwork }}
              style={styles.albumArt}
              contentFit="cover"
              transition={150}
            />
            <Text style={styles.albumTitle}>{t.album}</Text>
            <Text style={styles.albumArtist}>{t.artist}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Text style={styles.section}>Tracks</Text>
      {TRACKS.map((t, i) => (
        <Row
          key={t.id}
          track={t}
          active={i === current}
          onPress={() => onPlay(i)}
        />
      ))}
    </ScrollView>
  );
}

function Row({
  track,
  active,
  onPress,
}: {
  track: Track;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`Play ${track.title}`}
    >
      <Image
        source={{ uri: track.artwork }}
        style={styles.rowArt}
        contentFit="cover"
        transition={150}
      />
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, active && { color: track.color }]}>
          {track.title}
        </Text>
        <Text style={styles.rowArtist}>{track.artist}</Text>
      </View>
      {active ? (
        <View style={[styles.dot, { backgroundColor: track.color }]} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20 },
  title: {
    color: '#F3F4F6',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  section: {
    color: '#9AA0AB',
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 22,
    marginBottom: 10,
  },
  albums: { gap: 14, paddingRight: 20 },
  album: { width: 150 },
  albumArt: {
    width: 150,
    height: 150,
    borderRadius: 16,
    backgroundColor: '#1C1F26',
  },
  albumTitle: { color: '#F3F4F6', fontWeight: '700', marginTop: 8 },
  albumArtist: { color: '#9AA0AB', fontSize: 12, marginTop: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  pressed: { opacity: 0.7 },
  rowArt: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: '#1C1F26',
  },
  rowText: { flex: 1 },
  rowTitle: { color: '#F3F4F6', fontSize: 16, fontWeight: '600' },
  rowArtist: { color: '#9AA0AB', fontSize: 13, marginTop: 2 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
