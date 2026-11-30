// Lantern Clash — shared tuning: stage size, fighter stats and the move table.
// One file, one job: every number the fight runs on lives here, so a balance
// change never means hunting through the fighter, combat or render code.

export const STAGE = {
  width: 1280,
  height: 720,
  groundY: 596,
  leftWall: 70,
  rightWall: 1210,
  roundTime: 60,
  roundsToWin: 2,
  gravity: 0.9,
  walkSpeed: 4.6,
  jumpSpeed: -15.5,
};

export const PALETTE = {
  skyTop: '#1b1440',
  skyMid: '#3b2060',
  skyLow: '#7a2d5e',
  moon: '#ffe9b8',
  river: '#241a4d',
  bridge: '#6b4226',
  bridgeDark: '#4a2c18',
  plank: '#8a5a34',
  rope: '#d9b380',
  lanternGlow: '#ffb347',
  ember: '#ff7a2f',
  frost: '#7fd4ff',
};

// A move is one row of the table: how long it takes to come out, how long it
// can hit, how long you are stuck after it, how far it reaches, what it does.
export const MOVES = {
  jab:   { startup: 4,  active: 3,  recover: 9,  reach: 78,  damage: 5,  push: 3.2, hitstop: 4,  meter: 8,  height: 62 },
  heavy: { startup: 11, active: 4,  recover: 17, reach: 112, damage: 12, push: 7.0, hitstop: 7,  meter: 14, height: 74 },
  air:   { startup: 3,  active: 5,  recover: 6,  reach: 82,  damage: 7,  push: 4.0, hitstop: 5,  meter: 9,  height: 70 },
  special: { startup: 13, active: 2, recover: 22, reach: 60, damage: 9,  push: 5.0, hitstop: 6,  meter: -25, speed: 9.5 },
};

export const FIGHTERS = {
  koi: {
    id: 'koi',
    name: 'KAITO',
    title: 'the Koi Spirit',
    body: '#ff6b35',
    belly: '#ffd166',
    dark: '#c13b12',
    accent: '#ff9e5e',
    glow: '#ffb347',
    height: 118,
    width: 62,
    speed: 1.0,
    jump: 1.0,
    damage: 1.0,
    // Koi hits a little harder up close, a little slower to recover.
    jabDamage: 6,
    heavyDamage: 13,
    walk: 4.8,
  },
  crane: {
    id: 'crane',
    name: 'YUKI',
    title: 'the Crane Spirit',
    body: '#f4f7ff',
    belly: '#cfe6ff',
    dark: '#5b7fa6',
    accent: '#7fd4ff',
    glow: '#aee6ff',
    height: 142,
    width: 52,
    speed: 1.08,
    jump: 1.06,
    damage: 0.92,
    // Crane reaches further and walks faster, but each hit lands lighter.
    jabDamage: 5,
    heavyDamage: 11,
    walk: 5.2,
    reachBonus: 14,
  },
};

export const CONTROLS = {
  p1: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', down: 'KeyS',
    light: 'KeyF', heavy: 'KeyG', special: 'KeyH',
    label: 'P1  A/D move · W jump · S crouch · F light · G heavy · H ember orb',
  },
  p2: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', down: 'ArrowDown',
    light: 'Comma', heavy: 'Slash', special: 'Quote',
    label: 'P2  ←/→ move · ↑ jump · ↓ crouch · , light · / heavy · \' feather dart',
  },
};

// Deterministic random numbers (mulberry32) so a screenshot preset renders
// the same particles every time it is opened.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
