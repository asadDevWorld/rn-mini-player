# mini-player: behaviour spec

Written from the behaviour of two earlier demos (a mini player that expands to a full-screen player, and
an audio player with a waveform) and from what a music player showcase needs. Built from this document.

## Goal

A library of tracks with a persistent mini player bar at the bottom. Tap or drag the bar up: it expands
into a full player with artwork, a scrubbable progress bar, play, pause, previous and next, shuffle and
repeat, and a queue. Drag down or tap the chevron to collapse it. Audio plays for real with expo-audio,
and the bar keeps playing across screens.

## Screens

1. Library: album art grid and a track list; tapping a track starts it and shows the mini bar.
2. Mini bar: 64 px tall above the safe area, artwork, title, artist, play/pause, next; a thin progress
   line along its top edge.
3. Full player: artwork scales from the mini bar's thumbnail to a large square during the expansion,
   title and artist, a progress slider with elapsed and remaining time, transport controls, a queue
   list below that can be dragged up (second snap point).

## Transition

A single shared `progress` value (0 collapsed, 1 expanded) drives everything: the sheet height, the
artwork position and size, the fade between mini and full controls, the backdrop dim. A pan gesture
on the sheet sets progress with the finger; release snaps to 0 or 1 by position and velocity; a tap on
the mini bar springs to 1. The queue is a second stage past 1.

## Audio

expo-audio player with a queue; playback status updates the progress bar through a shared value every
250 ms; scrubbing seeks on release. Tracks are short royalty-free samples hosted online.

## Not in scope

Lock screen controls, offline caching, playlists.
