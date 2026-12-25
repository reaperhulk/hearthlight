// Musical material for each town. Chords are [MIDI root, minor?] per bar of
// eight pulses; melodies are steps of the pentatonic scale over that chord.
const _ = null;
export const MAJOR = [0, 2, 4, 7, 9, 12, 14, 16];
export const MINOR = [0, 3, 5, 7, 10, 12, 15, 17];
const M = (root) => [root, false],
  m = (root) => [root, true];
export const MUSIC = {
  first: {
    chords: [M(48), M(53), m(57), M(55), M(48), m(50), M(53), M(55)],
    day: 0.5,
    night: 0.43,
    lead: ["lute", "flute", "lute", "lute"],
  },
  meadow: {
    chords: [M(50), M(57), m(59), M(55), M(50), M(55), m(52), M(57)],
    day: 0.42,
    night: 0.4,
    lead: ["flute", "lute", "flute", "lute"],
  },
  marsh: {
    chords: [m(52), M(50), M(48), M(50), m(52), M(55), m(57), m(47)],
    day: 0.55,
    night: 0.46,
    lead: ["flute", "bell", "flute", "lute"],
  },
  ridge: {
    chords: [m(45), m(45), M(53), M(52), m(45), M(48), m(50), M(52)],
    day: 0.52,
    night: 0.41,
    lead: ["cello", "lute", "cello", "flute"],
  },
};
export const themeFor = (town) => MUSIC[town] || MUSIC.meadow;
// Four 32-pulse sentences, with rests for the world to be heard through.
export const PHRASES = [
  [0,_,3,5,_,3,2,_, 1,2,3,_,2,_,1,_, 0,_,3,4,_,3,2,_, 1,_,0,_,_,_,_,_],
  [2,_,3,5,6,_,5,3, 4,_,3,_,2,1,2,_, 3,_,4,5,_,4,3,_, 2,_,1,_,_,_,_,_],
  [0,_,_,3,_,_,2,_, 1,_,_,_,0,_,_,_, 4,_,_,3,_,_,2,_, 1,_,0,_,_,_,_,_],
  [3,4,5,_,6,5,4,_, 3,_,2,3,4,_,3,_, 2,_,1,0,_,1,2,_, 3,_,0,_,_,_,_,_],
];
// The king's theme answers itself low, then high.
export const BOSS = [
  [0,_,_,0,2,_,1,_, 0,_,_,_,3,_,2,_, 0,_,_,0,2,_,4,_, 3,_,_,_,_,_,_,_],
  [5,_,4,_,3,_,_,2, 3,_,_,_,_,_,_,_, 5,_,6,_,5,_,_,4, 3,_,2,_,0,_,_,_],
];
