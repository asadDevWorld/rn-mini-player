export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  art: string;
  uri: string;
  tint: string;
}

// Short royalty-free samples from the SoundHelix collection, used widely in player demos.
export const TRACKS: Track[] = [
  { id: '1', title: 'Night Drive', artist: 'Kai Mori', album: 'Neon Roads', art: 'https://picsum.photos/seed/art-1/600/600', uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', tint: '#7C3AED' },
  { id: '2', title: 'Glass Houses', artist: 'Lumen', album: 'Clear', art: 'https://picsum.photos/seed/art-2/600/600', uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', tint: '#0EA5E9' },
  { id: '3', title: 'Low Tide', artist: 'Harbour Lights', album: 'Salt', art: 'https://picsum.photos/seed/art-3/600/600', uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', tint: '#10B981' },
  { id: '4', title: 'Paper Planes', artist: 'Ada Rook', album: 'Fold', art: 'https://picsum.photos/seed/art-4/600/600', uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', tint: '#F97316' },
  { id: '5', title: 'Afterglow', artist: 'Kai Mori', album: 'Neon Roads', art: 'https://picsum.photos/seed/art-5/600/600', uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', tint: '#EC4899' },
  { id: '6', title: 'Silver Lining', artist: 'Lumen', album: 'Clear', art: 'https://picsum.photos/seed/art-6/600/600', uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', tint: '#EAB308' },
];

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}
