import type { ReactNode } from 'react';
import type { ImageSourcePropType } from 'react-native';

export interface MiniPlayerTrack {
  /** Stable id, used as the key of the row in the up-next list. */
  id: string;
  title: string;
  artist: string;
  /** Shown after the artist in the full player: "Artist · Album". */
  album?: string;
  /** Image URL or React Native image source. Ignored when `renderArtwork` is set. */
  artwork?: string | ImageSourcePropType;
  /** Top colour of the backdrop gradient. */
  color?: string;
}

/** Where artwork is drawn: the growing cover (mini bar to full player) or an up-next row. */
export type ArtworkVariant = 'player' | 'queue';

/** Render the artwork yourself, for example with expo-image. Fill the parent; it clips and sizes. */
export type RenderArtwork<T extends MiniPlayerTrack = MiniPlayerTrack> = (
  track: T,
  variant: ArtworkVariant
) => ReactNode;

export type HapticEvent = 'expand' | 'collapse';

export type HapticsCallback = (event: HapticEvent) => void;

export interface MiniPlayerProps<T extends MiniPlayerTrack = MiniPlayerTrack> {
  /** The playing track. Nothing is drawn while it is null. */
  track: T | null | undefined;
  isPlaying: boolean;
  /** Elapsed time in seconds. */
  position?: number;
  /** Track length in seconds. */
  duration?: number;
  /** Tracks listed under "Up next" in the full player, in order. */
  queue?: readonly T[];
  /** How many up-next rows to show. Default 3. */
  queueLimit?: number;
  shuffle?: boolean;
  repeat?: boolean;
  onPlayPause?: () => void;
  /** Called on scrub release with the target time in seconds. */
  onSeek?: (seconds: number) => void;
  onNext?: () => void;
  onPrevious?: () => void;
  /** Shows the shuffle toggle. Receives the new value. */
  onShuffle?: (shuffle: boolean) => void;
  /** Shows the repeat toggle. Receives the new value. */
  onRepeat?: (repeat: boolean) => void;
  /** An up-next row was tapped. `index` is its position in `queue`. */
  onQueueItemPress?: (track: T, index: number) => void;
  /** The player was opened by tap or drag. */
  onExpand?: () => void;
  /** The player was closed by tap or drag. */
  onCollapse?: () => void;
  /** Custom artwork. Default draws `track.artwork` with React Native `Image`. */
  renderArtwork?: RenderArtwork<T>;
  /** Called when the player opens or closes, to play haptic feedback. */
  haptics?: HapticsCallback;
  /** Top safe-area inset. Default from `useSafeAreaInsets()`. */
  topInset?: number;
  /** Bottom safe-area inset. Default from `useSafeAreaInsets()`. */
  bottomInset?: number;
  /** Bottom colour of the backdrop gradient. Default `#0B0C10`. */
  backgroundColor?: string;
}
