# Mini Player

A music player showcase for React Native. A library of tracks, a persistent mini bar at the bottom that keeps playing while you browse, and one gesture that expands the bar into a full player: the artwork grows from the bar's thumbnail into a large square, the controls cross-fade, and the backdrop takes the track's colour. Scrub the progress bar, skip, shuffle, repeat, and see what is up next. Audio plays for real through expo-audio.



https://github.com/user-attachments/assets/3540ab38-19cf-4371-bd27-b2bfbbd01a95



_Demo recorded on the iOS Simulator: [docs/demo.mp4](docs/demo.mp4)._

## Run it

```bash
npm install
npx expo start
```

Expo SDK 58, React Native 0.88, Reanimated 4, Gesture Handler 3, expo-audio, expo-image.

## How it works

- `src/usePlayer.ts` wraps expo-audio: one player, a queue, shuffle and repeat, and a shared value for progress updated from playback status every 250 ms.
- `src/PlayerSheet.tsx` is the bar and the full player in one view. A single `expand` shared value (0 to 1) drives the sheet's top and height, the artwork's position and size, the fade between mini and full controls, and which layer receives touches. A pan sets it with the finger; release snaps by position and velocity; a tap on the bar springs it open.
- The scrubber is a pan over the track that shows a live fraction while dragging and seeks on release.

## Credits

Inspired by the expandable mini player and audio player demos by Enzo Mangano at reactiive.io. Implemented from scratch for this app. Audio samples from SoundHelix.

## License

MIT © Asad Ali
