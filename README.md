# rn-mini-player

[![npm](https://img.shields.io/npm/v/@asaddevworld/mini-player)](https://www.npmjs.com/package/@asaddevworld/mini-player)

An expanding mini player for React Native. A persistent bar at the bottom that keeps playing while you browse, and one gesture that expands it into a full player: the artwork grows from the bar's thumbnail into a large square, the controls cross-fade, and the backdrop takes the track's colour. Scrub the progress bar, skip, shuffle, repeat, and see what is up next. The component draws the UI only: you bring the audio (expo-audio, react-native-track-player, anything) and drive it with props.



<a href="https://github.com/asadDevWorld/rn-mini-player/blob/main/docs/demo.mp4"><img src="https://raw.githubusercontent.com/asadDevWorld/rn-mini-player/main/docs/demo.gif" width="300" alt="rn-mini-player demo" /></a>



_Demo recorded on the iOS Simulator from the example app, shown at 2x speed. Full video: [docs/demo.mp4](docs/demo.mp4)._

## Install

```bash
npm install @asaddevworld/mini-player react-native-reanimated react-native-worklets react-native-gesture-handler react-native-safe-area-context expo-linear-gradient
```

With Expo:

```bash
npx expo install @asaddevworld/mini-player react-native-reanimated react-native-worklets react-native-gesture-handler react-native-safe-area-context expo-linear-gradient
```

Requires React Native 0.76 or newer, Reanimated 4, and Gesture Handler 3. Follow their installation guides once (Babel plugin for Worklets, `GestureHandlerRootView` at the root). In a bare React Native app, `expo-linear-gradient` needs `npx install-expo-modules` first.

## Setup

Wrap the app once, and render the player as the last child of a full-screen view so it sits above your content:

```tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Root />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

## Usage

```tsx
import { View } from 'react-native';
import { MiniPlayer } from '@asaddevworld/mini-player';

function Root() {
  const player = useMyAudio(); // your audio layer

  return (
    <View style={{ flex: 1 }}>
      <Library />
      <MiniPlayer
        track={player.track} // { id, title, artist, album?, artwork?, color? }
        isPlaying={player.playing}
        position={player.position}
        duration={player.duration}
        queue={player.upNext}
        shuffle={player.shuffle}
        repeat={player.repeat}
        onPlayPause={player.toggle}
        onSeek={(seconds) => player.seekTo(seconds)}
        onNext={player.next}
        onPrevious={player.previous}
        onShuffle={player.setShuffle}
        onRepeat={player.setRepeat}
        onQueueItemPress={(track) => player.play(track)}
      />
    </View>
  );
}
```

Pad scrolling content so the bar never covers the last row:

```tsx
import { MINI_PLAYER_HEIGHT } from '@asaddevworld/mini-player';

<ScrollView
  contentContainerStyle={{ paddingBottom: insets.bottom + MINI_PLAYER_HEIGHT + 32 }}
/>
```

Artwork is drawn with React Native `Image` from `track.artwork` (a URL or an image source). To use another image component, pass `renderArtwork`; it fills a clipped, sized box:

```tsx
import { Image } from 'expo-image';

<MiniPlayer
  {...props}
  renderArtwork={(track, variant) => (
    <Image
      source={{ uri: track.artwork }}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      transition={variant === 'player' ? 150 : undefined}
    />
  )}
/>
```

Haptics are a callback, so the package does not depend on a haptics library:

```tsx
import * as Haptics from 'expo-haptics';

<MiniPlayer
  {...props}
  haptics={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
/>
```

## API

### `<MiniPlayer />`

| prop | type | default | description |
|---|---|---|---|
| `track` | `T \| null` | required | The playing track. Nothing is drawn while it is `null`. |
| `isPlaying` | `boolean` | required | Shows pause or play. |
| `position` | `number` | `0` | Elapsed time in seconds. Drives the progress line and the scrubber. |
| `duration` | `number` | `0` | Track length in seconds. |
| `queue` | `T[]` | | Tracks listed under "Up next", in order. The section is hidden when empty. |
| `queueLimit` | `number` | `3` | How many up-next rows to show. |
| `shuffle` | `boolean` | `false` | Shuffle toggle state. |
| `repeat` | `boolean` | `false` | Repeat toggle state. |
| `onPlayPause` | `() => void` | | Play/pause button in the bar and the full player. |
| `onSeek` | `(seconds) => void` | | Called when the scrubber is released, with the target time. |
| `onNext` | `() => void` | | Next button in the bar and the full player. |
| `onPrevious` | `() => void` | | Previous button in the full player. |
| `onShuffle` | `(shuffle) => void` | | Shows the shuffle toggle. Receives the new value. |
| `onRepeat` | `(repeat) => void` | | Shows the repeat toggle. Receives the new value. |
| `onQueueItemPress` | `(track, index) => void` | | An up-next row was tapped. `index` is its position in `queue`. |
| `onExpand` | `() => void` | | The player was opened by a tap on the bar or a drag up. |
| `onCollapse` | `() => void` | | The player was closed by the chevron or a drag down. |
| `renderArtwork` | `(track, variant) => ReactNode` | `Image` from `track.artwork` | Custom artwork. `variant` is `'player'` (the growing cover) or `'queue'` (an up-next row). |
| `haptics` | `(event: 'expand' \| 'collapse') => void` | | Called when the player opens or closes. |
| `topInset` | `number` | `useSafeAreaInsets().top` | Top safe-area inset. |
| `bottomInset` | `number` | `useSafeAreaInsets().bottom` | Bottom safe-area inset. |
| `backgroundColor` | `string` | `'#0B0C10'` | Bottom colour of the backdrop gradient. |

### `MiniPlayerTrack`

| field | type | description |
|---|---|---|
| `id` | `string` | Stable id, used as the key of up-next rows. |
| `title` | `string` | |
| `artist` | `string` | |
| `album` | `string` | Optional. Shown as "Artist · Album" in the full player. |
| `artwork` | `string \| ImageSourcePropType` | Optional. URL or image source. |
| `color` | `string` | Optional. Top colour of the backdrop gradient. |

`MiniPlayer` is generic: pass your own track type with extra fields and the callbacks hand it back typed.

### Also exported

- `MINI_PLAYER_HEIGHT`: height of the collapsed bar (64).
- `formatTime(seconds)`: `m:ss`, as used by the scrubber.

## How it works

- One `expand` shared value (0 to 1) drives the sheet's top and height, the artwork's position and size, the fade between mini and full controls, and which layer receives touches. A pan sets it with the finger; release snaps by position and velocity; a tap on the bar springs it open.
- The progress line and scrubber read a shared value updated from `position / duration`.
- The scrubber is a pan over the track that shows a live fraction while dragging and seeks on release.

## Run the example

```bash
yarn
yarn example ios
```

The example is a track library with real audio through expo-audio (`example/src/usePlayer.ts`): one player, a queue, shuffle and repeat. Artwork uses expo-image and haptics use expo-haptics, both wired through props.

## Credits

Inspired by the expandable mini player and audio player demos by Enzo Mangano at reactiive.io. Implemented from scratch for this package. Audio samples from SoundHelix.

## License

MIT © Asad Ali
