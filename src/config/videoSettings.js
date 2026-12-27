// Each video lists sources in priority order. The .mp4 files are lossless remuxes of your originals
// (same video/audio streams, streaming-friendly). If one fails to load, the next is tried.
export const videos = {
  clock:      ['/videos/clock.mp4'],
  gate:       ['/videos/gate.mp4', '/videos/gate.mov'],
  mindflayer: ['/videos/mindflayer-building.mp4'],
  success:    ['/videos/success.mp4', '/videos/success.mov'],
  failure:    ['/videos/failure.mp4', '/videos/failure.mov'],
};
export const videoSettings = {
  clock: { minPlaySeconds: 1 },                   // 1st tap starts the clock with sound; the next tap (after this much playback) continues
  gate: { segment: { start: 0, end: 27 } },       // play only 00:00–00:27; skip everything after 00:27
  mindflayer: {
  segment: { start: 3 },
  passwordAt: 7
},              // password screen appears at this video time, video keeps playing
  failure: { captionStart: 4.5, captionDuration: 3, caption: "YOU BROKE SO EASILY." }, // seconds into failure video
};
// Text shown over the final frame of each ending video (one entry per line).
export const endMessages = {
  success: ["CONGRATULATIONS!! YOU SAVED US"],
  failure: ["YOU SHOULDN'T HAVE TRIED."],
};
export const showReplay = true; // small "BEGIN AGAIN" button on the ending screens
