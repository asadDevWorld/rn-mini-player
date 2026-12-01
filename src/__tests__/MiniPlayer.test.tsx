import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MiniPlayer, type MiniPlayerTrack } from '../index';

const METRICS = {
  frame: { x: 0, y: 0, width: 400, height: 800 },
  insets: { top: 50, left: 0, right: 0, bottom: 34 },
};

const TRACK: MiniPlayerTrack = {
  id: '1',
  title: 'Night Drive',
  artist: 'Kai Mori',
  album: 'Neon Roads',
  color: '#7C3AED',
};

const QUEUE: MiniPlayerTrack[] = [
  { id: '2', title: 'Glass Houses', artist: 'Lumen' },
  { id: '3', title: 'Low Tide', artist: 'Harbour Lights' },
  { id: '4', title: 'Paper Planes', artist: 'Ada Rook' },
  { id: '5', title: 'Afterglow', artist: 'Kai Mori' },
];

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <GestureHandlerRootView>
      <SafeAreaProvider initialMetrics={METRICS}>{children}</SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function press(label: string) {
  const target = screen
    .UNSAFE_queryAllByProps({ accessibilityLabel: label })
    .find((p) => typeof p.props.onPress === 'function');
  if (!target) {
    throw new Error(`no pressable labelled ${label}`);
  }
  target.props.onPress();
}

describe('MiniPlayer', () => {
  it('draws nothing without a track', () => {
    render(
      <Providers>
        <MiniPlayer track={null} isPlaying={false} />
      </Providers>
    );
    expect(screen.queryByLabelText('Open player')).toBeNull();
  });

  it('shows the track, times and the first up-next rows', () => {
    render(
      <Providers>
        <MiniPlayer
          track={TRACK}
          isPlaying
          position={65}
          duration={200}
          queue={QUEUE}
        />
      </Providers>
    );
    expect(screen.getAllByText('Night Drive')).toHaveLength(2);
    expect(screen.getByText('Kai Mori · Neon Roads')).toBeTruthy();
    expect(screen.getByText('1:05')).toBeTruthy();
    expect(screen.getByText('-2:15')).toBeTruthy();
    expect(screen.getByText('Low Tide')).toBeTruthy();
    expect(screen.queryByText('Afterglow')).toBeNull();
    expect(screen.getAllByLabelText('Pause')).toHaveLength(2);
  });

  it('calls the transport, toggle, queue and expand callbacks', () => {
    const onPlayPause = jest.fn();
    const onNext = jest.fn();
    const onPrevious = jest.fn();
    const onShuffle = jest.fn();
    const onRepeat = jest.fn();
    const onQueueItemPress = jest.fn();
    const onExpand = jest.fn();
    const onCollapse = jest.fn();
    const haptics = jest.fn();
    const ui = (
      <Providers>
        <MiniPlayer
          track={TRACK}
          isPlaying={false}
          queue={QUEUE}
          repeat
          onPlayPause={onPlayPause}
          onNext={onNext}
          onPrevious={onPrevious}
          onShuffle={onShuffle}
          onRepeat={onRepeat}
          onQueueItemPress={onQueueItemPress}
          onExpand={onExpand}
          onCollapse={onCollapse}
          haptics={haptics}
        />
      </Providers>
    );
    render(ui);
    // Collapsed: the bar takes touches, the full player does not.
    fireEvent.press(screen.getAllByLabelText('Play')[0]!);
    fireEvent.press(screen.getAllByLabelText('Next')[0]!);
    fireEvent.press(screen.getByLabelText('Previous'));
    expect(onPlayPause).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrevious).not.toHaveBeenCalled();

    fireEvent.press(screen.getByLabelText('Open player'));
    expect(onExpand).toHaveBeenCalledTimes(1);

    // The open animation does not run under Jest, so call the full player's buttons directly.
    press('Previous');
    press('Shuffle');
    press('Repeat');
    press('Play Low Tide');
    press('Collapse player');
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onShuffle).toHaveBeenCalledWith(true);
    expect(onRepeat).toHaveBeenCalledWith(false);
    expect(onQueueItemPress).toHaveBeenCalledWith(QUEUE[1], 1);
    expect(onCollapse).toHaveBeenCalledTimes(1);
    expect(haptics.mock.calls).toEqual([['expand'], ['collapse']]);
  });

  it('hides the toggles without callbacks and uses renderArtwork', () => {
    const renderArtwork = jest.fn((t: MiniPlayerTrack, variant: string) => (
      <Text>{`${variant}:${t.id}`}</Text>
    ));
    render(
      <Providers>
        <MiniPlayer
          track={TRACK}
          isPlaying={false}
          queue={QUEUE.slice(0, 1)}
          renderArtwork={renderArtwork}
        />
      </Providers>
    );
    expect(screen.queryByLabelText('Shuffle')).toBeNull();
    expect(screen.queryByLabelText('Repeat')).toBeNull();
    expect(screen.getByText('player:1')).toBeTruthy();
    expect(screen.getByText('queue:2')).toBeTruthy();
  });
});
