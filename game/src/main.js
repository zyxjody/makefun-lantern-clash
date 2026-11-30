// Lantern Clash — boot: size the canvas, build the game, run the loop.
// The canvas is a fixed 1280x720 stage, scaled by CSS to fit the window.
// ?shot=title|fight|special|ko freezes a deterministic frame for screenshots.

import { Game } from './game.js';

const canvas = document.getElementById('stage');
const game = new Game(canvas);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') || 7);
  // Screenshot mode: hide the page footer so the canvas fills the frame.
  const note = document.getElementById('note');
  if (note) note.style.display = 'none';
  game.applyShot(shot, seed);
}

function frame() {
  game.update();
  game.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
