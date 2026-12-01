import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { TRACKS, type Track } from './data';

export interface Player {
  track: Track | null;
  index: number;
  queue: Track[];
  playing: boolean;
  shuffle: boolean;
  repeat: boolean;
  duration: number;
  position: number;
  play: (index: number) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  /** Seek to a time in seconds. */
  seek: (seconds: number) => void;
  setShuffle: (v: boolean) => void;
  setRepeat: (v: boolean) => void;
}

export function usePlayer(): Player {
  const [index, setIndex] = useState(-1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const track = index >= 0 ? (TRACKS[index] ?? null) : null;
  const player = useAudioPlayer(track ? { uri: track.uri } : null, {
    updateInterval: 250,
  });
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (track) {
      player.play();
    }
  }, [track, player]);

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
    (seconds: number) => {
      player.seekTo(seconds);
    },
    [player]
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
      play: setIndex,
      toggle,
      next,
      previous,
      seek,
      setShuffle,
      setRepeat,
    }),
    [
      track,
      index,
      status.playing,
      status.duration,
      status.currentTime,
      shuffle,
      repeat,
      toggle,
      next,
      previous,
      seek,
    ]
  );
}
