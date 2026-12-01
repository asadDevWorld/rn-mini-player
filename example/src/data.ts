export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  uri: string;
  color: string;
}

// Short royalty-free samples from the SoundHelix collection, used widely in player demos.
export const TRACKS: Track[] = [
  {
    id: '1',
    title: 'Night Drive',
    artist: 'Kai Mori',
    album: 'Neon Roads',
    artwork: 'https://picsum.photos/seed/art-1/600/600',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    color: '#7C3AED',
  },
  {
    id: '2',
    title: 'Glass Houses',
    artist: 'Lumen',
    album: 'Clear',
    artwork: 'https://picsum.photos/seed/art-2/600/600',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    color: '#0EA5E9',
  },
  {
    id: '3',
    title: 'Low Tide',
    artist: 'Harbour Lights',
    album: 'Salt',
    artwork: 'https://picsum.photos/seed/art-3/600/600',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    color: '#10B981',
  },
  {
    id: '4',
    title: 'Paper Planes',
    artist: 'Ada Rook',
    album: 'Fold',
    artwork: 'https://picsum.photos/seed/art-4/600/600',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    color: '#F97316',
  },
  {
    id: '5',
    title: 'Afterglow',
    artist: 'Kai Mori',
    album: 'Neon Roads',
    artwork: 'https://picsum.photos/seed/art-5/600/600',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    color: '#EC4899',
  },
  {
    id: '6',
    title: 'Silver Lining',
    artist: 'Lumen',
    album: 'Clear',
    artwork: 'https://picsum.photos/seed/art-6/600/600',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    color: '#EAB308',
  },
];
