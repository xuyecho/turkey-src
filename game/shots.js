// shots.js — deterministic screenshot presets and the headless self-test.
// `?shot=start|play|kitchen|end&seed=N` freezes the game in a composed state
// so screenshots are real renders of the game's own code, reproducible.
// `?selftest=1` runs the simulation headlessly and reports into the DOM.
import { createWorld, updateWorld, GROUND_Y, WORLD_LENGTH } from './world.js';

// A competent bot: jump when a hazard is close ahead, sprint between hazards,
// duck into a haystack when the farmer is near. Used by the self-test and by
// the screenshot presets so both prove the game is actually winnable.
export function botInput(world, step) {
  const t = world.turkey;
  const tx = t.x;
  let jump = false;
  let duck = false;
  let sprint = step % 200 < 150;
  if (t.onGround && !t.hidden) {
    for (const e of world.entities) {
      const ahead = e.x - tx;
      if (ahead < -40 || ahead > 450) continue;
      if (e.kind === 'corn') continue;
      if (e.kind === 'haystack') {
        // Hide when the farmer is close and we overlap the stack.
        if (ahead < 30 && ahead > -90 && world.farmer.gap < 200) duck = true;
        continue;
      }
      // Sprinting shortens the time spent over an obstacle, so sprint
      // whenever a hazard is near; jump late so the turkey is still high
      // while the obstacle's far edge passes underneath.
      if (ahead < 450) sprint = true;
      if (ahead < 100 && ahead > -20) jump = true;
    }
    for (const k of world.knives) {
      const dx = k.x - tx;
      if (dx > 0 && dx < 220) {
        // A high knife flies over a ducking turkey; a low one must be jumped.
        if (k.y < GROUND_Y - 90) duck = true;
        else jump = true;
      }
    }
  }
  return {
    left: false,
    right: sprint,
    duck,
    jumpPressed: jump,
  };
}

// Drive the world with scripted inputs. Returns a summary of what happened.
export function simulate(seed, seconds, scripted = true) {
  const world = createWorld(seed);
  const dt = 1 / 60;
  const steps = Math.floor(seconds / dt);
  let jumps = 0;
  let hides = 0;
  for (let i = 0; i < steps; i++) {
    const input = scripted ? botInput(world, i) : { left: false, right: false, duck: false, jumpPressed: false };
    if (input.jumpPressed) jumps++;
    const wasHidden = world.turkey.hidden;
    updateWorld(world, input, dt, null);
    if (world.turkey.hidden && !wasHidden) hides++;
    if (world.over) break;
  }
  return {
    seed,
    seconds: +world.time.toFixed(2),
    distance: Math.floor(world.distance),
    score: Math.floor(world.score),
    corn: world.corn,
    hearts: world.hearts,
    zone: world.zone,
    over: world.over,
    jumps,
    hides,
    entitiesSeen: world.entities.length,
    knivesThrown: world.log.filter((l) => l.event.startsWith('knife')).length,
    events: world.log.map((l) => l.event),
    sane:
      Number.isFinite(world.distance) &&
      Number.isFinite(world.score) &&
      world.distance > 0 &&
      world.hearts >= 0 &&
      world.hearts <= 3,
  };
}

export function runSelfTest() {
  const results = {};
  // 1. A 45-second run with a competent bot must survive, progress, collect
  // corn and meet hazards. (45 s at ~7 m/s is about 315 m, not 600.)
  const run = simulate(7, 45);
  results.run45 = run;
  results.run45Pass = run.sane && !run.over && run.distance > 250 && run.corn > 0 && run.knivesThrown > 0;

  // 2. Determinism: the same seed twice gives the same numbers.
  const a = simulate(7, 20);
  const b = simulate(7, 20);
  results.deterministic =
    a.distance === b.distance && a.score === b.score && a.corn === b.corn && a.hearts === b.hearts;
  results.determinismDetail = { a: { d: a.distance, s: a.score, c: a.corn, h: a.hearts }, b: { d: b.distance, s: b.score, c: b.corn, h: b.hearts } };

  // 3. A passive turkey (no input) must eventually be caught, not run forever.
  const idle = simulate(11, 120, false);
  results.idleCaught = idle.over === 'caught';
  results.idleDetail = { distance: idle.distance, over: idle.over, seconds: idle.seconds };

  // 4. The escape path: teleport near the gate and confirm the win fires.
  const winWorld = createWorld(3);
  winWorld.distance = WORLD_LENGTH - 5;
  updateWorld(winWorld, { left: false, right: true, duck: false, jumpPressed: false }, 1 / 60, null);
  // A few more steps to cross the line.
  for (let i = 0; i < 120 && !winWorld.over; i++) {
    updateWorld(winWorld, { left: false, right: true, duck: false, jumpPressed: false }, 1 / 60, null);
  }
  results.escapeWorks = winWorld.over === 'escaped';
  results.escapeDetail = { over: winWorld.over, score: Math.floor(winWorld.score) };

  // 5. A heartless turkey is caught on the next hit.
  const doom = createWorld(5);
  doom.hearts = 1;
  doom.turkey.invuln = 0;
  doom.entities.push({ kind: 'fence', x: doom.turkey.x + 10, w: 26, h: 66, y: 0, passed: false });
  updateWorld(doom, { left: false, right: false, duck: false, jumpPressed: false }, 1 / 60, null);
  results.lastHeartCaught = doom.over === 'caught';
  results.lastHeartDetail = { over: doom.over, hearts: doom.hearts };

  results.allPass =
    results.run45Pass && results.deterministic && results.idleCaught && results.escapeWorks && results.lastHeartCaught;
  return results;
}

// Compose a frozen, photogenic state for a screenshot.
export function applyShot(game, shot, seed) {
  const world = createWorld(seed);
  if (shot === 'start') {
    game.screen = 'title';
    game.world = world;
    game.frozen = true;
    return;
  }
  if (shot === 'play' || shot === 'kitchen') {
    // Simulate forward with the scripted bot to a lively mid-run moment.
    const target = shot === 'kitchen' ? 2450 : 420;
    const dt = 1 / 60;
    let i = 0;
    while (world.distance < target && !world.over && i < 60 * 400) {
      updateWorld(world, botInput(world, i), dt, null);
      i++;
    }
    // Let the turkey land before freezing, so the shot reads as a run
    // in play rather than a turkey floating over a barn roof.
    for (let s = 0; s < 90 && !world.turkey.onGround; s++) {
      updateWorld(world, { left: false, right: false, duck: false, jumpPressed: false }, dt, null);
    }
    if (shot === 'kitchen') {
      // Guarantee the oven is on screen for the kitchen shot.
      world.entities.push({ kind: 'oven', x: 760, w: 100, h: 118, y: 0, passed: false });
      world.entities.push({ kind: 'corn', x: 950, w: 26, h: 30, y: 150, passed: false });
      world.entities.push({ kind: 'corn', x: 996, w: 26, h: 30, y: 150, passed: false });
      world.knives.push({ x: 620, y: 300, vx: 560, vy: -100, rot: 0.8, vr: 9, kind: 'thrown' });
    } else {
      world.entities.push({ kind: 'fence', x: 700, w: 26, h: 66, y: 0, passed: false });
      world.entities.push({ kind: 'haybale', x: 900, w: 76, h: 88, y: 0, passed: false });
      world.entities.push({ kind: 'corn', x: 560, w: 26, h: 30, y: 34, passed: false });
      world.entities.push({ kind: 'corn', x: 606, w: 26, h: 30, y: 34, passed: false });
      world.entities.push({ kind: 'haystack', x: 1080, w: 110, h: 96, y: 0, passed: false });
    }
    world.bannerT = 0;
    game.screen = 'play';
    game.world = world;
    game.frozen = true;
    game.animT = 1.7;
    return;
  }
  if (shot === 'end') {
    const dt = 1 / 60;
    let i = 0;
    while (world.distance < WORLD_LENGTH - 2 && !world.over && i < 60 * 400) {
      updateWorld(world, botInput(world, i), dt, null);
      i++;
    }
    for (let j = 0; j < 120 && !world.over; j++) {
      updateWorld(world, { left: false, right: true, duck: false, jumpPressed: false }, dt, null);
    }
    world.bannerT = 0;
    game.screen = world.over === 'escaped' ? 'escaped' : 'caught';
    game.world = world;
    game.frozen = true;
    game.animT = 1.7;
    return;
  }
  // Unknown shot: title.
  game.screen = 'title';
  game.world = world;
  game.frozen = true;
}
