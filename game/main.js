// main.js — Gobble Dash boot and game loop: title -> run -> caught / escaped.
// The simulation lives in world.js, the drawing in render.js, the sounds in
// audio.js. `?shot=` freezes a composed frame for screenshots; `?selftest=1`
// runs the headless simulation and reports into the page for verification.
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { createWorld, updateWorld } from './world.js';
import { render } from './render.js';
import { applyShot, runSelfTest } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261127') || 20261127;

const game = {
  screen: 'title', // 'title' | 'play' | 'caught' | 'escaped'
  world: createWorld(seed),
  input: new Input(canvas),
  sfx: new SoundBank(),
  animT: 0,
  frozen: false,
  best: 0,
  endTimer: 0,
};

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function startRun() {
  game.world = createWorld((seed + Date.now()) % 2147483647);
  game.screen = 'play';
  game.sfx.ensure();
  game.sfx.gobble();
  game.sfx.startMusic();
  setStatus('Running! Jump the fences, grab corn, outrun the farmer.');
}

function endRun() {
  const w = game.world;
  game.screen = w.over; // 'caught' | 'escaped'
  game.endTimer = 0;
  game.sfx.stopMusic();
  if (w.over === 'escaped') {
    game.sfx.fanfare();
    setStatus(`Escaped! Final score ${Math.floor(w.score)}. Press R to run again.`);
  } else {
    game.sfx.caughtSting();
    setStatus(`Caught! ${w.overReason} Final score ${Math.floor(w.score)}. Press R to run again.`);
  }
  if (Math.floor(w.score) > game.best) game.best = Math.floor(w.score);
}

function frame(now) {
  const dt = Math.min(0.033, 0.016);
  if (!game.frozen) {
    game.animT += dt;
    const input = game.input.state();
    if (input.mutePressed) {
      game.sfx.ensure();
      game.sfx.setMuted(!game.sfx.muted);
    }
    if (game.screen === 'title') {
      if (input.startPressed) startRun();
    } else if (game.screen === 'play') {
      updateWorld(game.world, input, dt, game.sfx);
      if (game.world.over) endRun();
    } else {
      game.endTimer += dt;
      if (game.endTimer > 0.6 && input.restartPressed) startRun();
    }
  }
  render(ctx, game);
  requestAnimationFrame(frame);
}

// Headless self-test: report into the DOM so a headless browser can read it.
if (params.get('selftest') === '1') {
  const results = runSelfTest();
  const pre = document.getElementById('selftest-output');
  if (pre) pre.textContent = JSON.stringify(results, null, 2);
  document.title = results.allPass ? 'SELFTEST PASS' : 'SELFTEST FAIL';
  setStatus(results.allPass ? 'Self-test passed.' : 'Self-test failed.');
} else if (params.get('shot')) {
  applyShot(game, params.get('shot'), seed);
  setStatus(`Screenshot mode: ${params.get('shot')}.`);
}

// Debug handle for headless playtests (read-only state inspection).
window.__gobble = game;

requestAnimationFrame(frame);
