import { useCallback, useEffect, useMemo, useState } from 'react';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import { TRACKS, type Track } from './data';

export interface Player {
  track: Track | null;
  index: number;
  queue: Track[];
  playing: boolean;
  shuffle: boolean;
  repeat: boolean;
  duration: number;
  /** 0..1, updated from playback status. */
  progress: SharedValue<number>;
  position: number;
  play: (index: number) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  seek: (fraction: number) => void;
  setShuffle: (v: boolean) => void;
  setRepeat: (v: boolean) => void;
}

export function usePlayer(): Player {
  const [index, setIndex] = useState(-1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const track = index >= 0 ? (TRACKS[index] ?? null) : null;
  const player = useAudioPlayer(track ? { uri: track.uri } : null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const progress = useSharedValue(0);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (track) {
      player.play();
    }
  }, [track, player]);

  useEffect(() => {
    if (status.duration > 0) {
      progress.value = status.currentTime / status.duration;
    }
  }, [status.currentTime, status.duration, progress]);

  const next = useCallback(() => {
    setIndex((i) => {
      if (shuffle) {
        let n = i;
        while (n === i && TRACKS.length > 1) {
          n = Math.floor(Math.random() * TRACKS.length);
        }
        return n;
      }
      return (i + 1) % TRACKS.length;
    });
  }, [shuffle]);

  useEffect(() => {
    if (status.didJustFinish) {
      if (repeat) {
        player.seekTo(0);
        player.play();
      } else {
        next();
      }
    }
  }, [status.didJustFinish, repeat, next, player]);

  const previous = useCallback(() => {
    if (status.currentTime > 3) {
      player.seekTo(0);
      return;
    }
    setIndex((i) => (i - 1 + TRACKS.length) % TRACKS.length);
  }, [status.currentTime, player]);

  const toggle = useCallback(() => {
    if (status.playing) {
      player.pause();
    } else {
      player.play();
    }
  }, [status.playing, player]);

  const seek = useCallback(
    (fraction: number) => {
      if (status.duration > 0) {
        player.seekTo(fraction * status.duration);
      }
    },
    [status.duration, player]
  );

  return useMemo(
    () => ({
      track,
      index,
      queue: TRACKS,
      playing: status.playing,
      shuffle,
      repeat,
      duration: status.duration,
      position: status.currentTime,
      progress,
      play: setIndex,
      toggle,
      next,
      previous,
      seek,
      setShuffle,
      setRepeat,
    }),
    [track, index, status.playing, status.duration, status.currentTime, shuffle, repeat, progress, toggle, next, previous, seek]
  );
}
