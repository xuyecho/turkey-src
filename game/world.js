// world.js — the Gobble Dash simulation: Tom the turkey runs from the farmyard,
// through the barn, to the kitchen, chased by the farmer. Distance, obstacles,
// corn, haystack hiding spots, thrown carving knives and the farmer's pursuit
// all live here. Pure logic: no drawing, no DOM, so self-tests can drive it.
import { RNG } from './random.js';

export const WORLD_LENGTH = 3000; // metres to the forest gate: escape!
export const GROUND_Y = 600;
export const ZONE_NAMES = ['The Farmyard', 'The Barn', 'The Kitchen'];
export const ZONE_SUBTITLES = [
  'Dodge the fences — the farmer is right behind you!',
  'Crates and pitchforks — keep running!',
  'The oven! Jump it and reach the forest gate!',
];
const ZONE_BOUNDS = [1000, 2000];
const PX_PER_M = 38;

export function zoneAt(distance) {
  if (distance < ZONE_BOUNDS[0]) return 0;
  if (distance < ZONE_BOUNDS[1]) return 1;
  return 2;
}

// Obstacle shapes: width/height in px, whether ducking under them works.
const OBSTACLES = {
  fence: { w: 26, h: 66, duck: false, minZone: 0, weight: 3 },
  haybale: { w: 76, h: 88, duck: false, minZone: 0, weight: 3 },
  crate: { w: 64, h: 58, duck: false, minZone: 1, weight: 3 },
  pitchfork: { w: 30, h: 96, duck: false, minZone: 1, weight: 2 },
  oven: { w: 100, h: 118, duck: false, minZone: 2, weight: 3 },
  pot: { w: 92, h: 46, duck: false, minZone: 2, weight: 2 },
  puddle: { w: 60, h: 16, duck: false, minZone: 0, weight: 1 },
};

export function createWorld(seed) {
  const rng = new RNG(seed);
  return {
    seed,
    rng,
    time: 0,
    distance: 0,
    score: 0,
    corn: 0,
    hearts: 3,
    zone: 0,
    banner: ZONE_NAMES[0],
    bannerSub: ZONE_SUBTITLES[0],
    bannerT: 2.2,
    over: null, // 'caught' | 'escaped'
    overReason: '',
    turkey: {
      x: 230, y: 0, vy: 0, onGround: true, duck: false,
      hidden: false, hiddenT: 0, stumble: 0, invuln: 0, runPhase: 0,
    },
    farmer: { gap: 300, throwT: 7.0, searching: 0, spotted: false },
    entities: [], // {kind, x, w, h, y (height above ground), passed, bob}
    knives: [], // {x, y, vx, vy, rot, vr, kind}
    rainT: 6,
    lastSpawnX: 1250,
    log: [],
  };
}

function log(world, event) {
  world.log.push({ t: +world.time.toFixed(2), d: Math.floor(world.distance), event });
}

function spawnAhead(world) {
  const z = world.zone;
  const rng = world.rng;
  // Gap between hazards: wide enough to land and jump again between two
  // obstacles even at the fastest scroll speed (jump airtime ~0.82 s).
  const gap = rng.range(430, 680) - z * 15;
  const x = world.lastSpawnX + gap;
  world.lastSpawnX = x;
  const roll = rng.next();
  if (roll < 0.16) {
    // A line of corn, low or high (high ones reward a jump).
    const high = rng.chance(0.45);
    const n = rng.int(3, 5);
    for (let i = 0; i < n; i++) {
      world.entities.push({ kind: 'corn', x: x + i * 46, w: 26, h: 30, y: high ? 150 : 34, passed: false });
    }
    return;
  }
  if (roll < 0.24 && z >= 0) {
    // A haystack: press Down inside it to hide from the farmer.
    world.entities.push({ kind: 'haystack', x, w: 110, h: 96, y: 0, passed: false });
    return;
  }
  const kinds = Object.keys(OBSTACLES).filter((k) => OBSTACLES[k].minZone <= z);
  const weights = kinds.map((k) => OBSTACLES[k].weight);
  let total = 0;
  for (const w of weights) total += w;
  let r = rng.next() * total;
  let kind = kinds[0];
  for (let i = 0; i < kinds.length; i++) {
    r -= weights[i];
    if (r <= 0) {
      kind = kinds[i];
      break;
    }
  }
  const o = OBSTACLES[kind];
  world.entities.push({ kind, x, w: o.w, h: o.h, y: 0, passed: false, bob: rng.range(0, 6) });
  // Sometimes a corn arcs over the obstacle as a reward for jumping it.
  if (rng.chance(0.4)) {
    world.entities.push({ kind: 'corn', x: x + o.w / 2 - 13, w: 26, h: 30, y: 150, passed: false });
  }
}

function turkeyBox(world) {
  const t = world.turkey;
  const h = t.duck ? 46 : 76;
  return { x: t.x - 24, y: GROUND_Y - h - t.y, w: 52, h };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function hurtTurkey(world, sfx, cause) {
  const t = world.turkey;
  if (t.invuln > 0 || t.hidden) return;
  world.hearts -= 1;
  t.stumble = 0.8;
  t.invuln = 1.4;
  world.farmer.gap = Math.max(30, world.farmer.gap - 70);
  if (sfx) sfx.hit();
  log(world, `hit:${cause}:hearts=${world.hearts}`);
  if (world.hearts <= 0) {
    world.over = 'caught';
    world.overReason = cause === 'knife' ? 'A carving knife found its mark.' : 'You tripped one time too many.';
    log(world, 'caught:hearts');
  }
}

// One simulation step. `input` is a plain object {left,right,duck,jumpPressed};
// `sfx` may be null (self-tests) or a SoundBank-like {jump,pickup,hit,whoosh,gobble,spotted,hide,dodge}.
export function updateWorld(world, input, dt, sfx) {
  if (world.over) return;
  const t = world.turkey;
  const f = world.farmer;
  world.time += dt;

  // --- zone changes -------------------------------------------------------
  const z = zoneAt(world.distance);
  if (z !== world.zone) {
    world.zone = z;
    world.banner = ZONE_NAMES[z];
    world.bannerSub = ZONE_SUBTITLES[z];
    world.bannerT = 2.4;
    world.score += 100;
    log(world, `zone:${z}`);
    if (sfx) sfx.gobble();
  }
  if (world.bannerT > 0) world.bannerT -= dt;

  // --- turkey speed -------------------------------------------------------
  const baseSpeed = 7 + world.zone * 0.7;
  let speed = baseSpeed;
  if (input.right) speed += 2.4;
  if (input.left) speed -= 2.6;
  if (t.stumble > 0) speed *= 0.45;
  if (t.hidden) speed = 0;
  speed = Math.max(0, speed);
  const scroll = speed * PX_PER_M;

  // --- jump / duck physics ------------------------------------------------
  t.duck = !!input.duck && t.onGround && !t.hidden;
  // Vertical physics: t.y is height above the ground, vy positive is upward.
  // Jump: vy 950, gravity 2000 -> airtime ~0.95 s, apex ~226 px: high enough
  // for the oven (118 px) yet short enough to land between close obstacles.
  if (input.jumpPressed && t.onGround && !t.hidden) {
    t.vy = 950;
    t.onGround = false;
    if (sfx) sfx.jump();
  }
  if (!t.onGround) {
    t.vy -= 2000 * dt;
    t.y += t.vy * dt;
    if (t.y <= 0) {
      t.y = 0;
      if (t.vy < 0) {
        t.vy = 0;
        t.onGround = true;
      }
    }
  }
  if (t.stumble > 0) t.stumble -= dt;
  if (t.invuln > 0) t.invuln -= dt;
  t.runPhase += (scroll / 38) * dt * 2.2;

  // --- hiding in a haystack ----------------------------------------------
  if (t.hidden) {
    t.hiddenT -= dt;
    f.searching = Math.max(0, f.searching - dt);
    if (t.hiddenT <= 0 || input.jumpPressed) {
      t.hidden = false;
      f.gap = Math.min(420, f.gap + 45);
      log(world, 'emerge');
    }
  }

  // --- distance, score, scrolling -----------------------------------------
  world.distance += speed * dt;
  world.score += speed * dt * 1;
  for (const e of world.entities) e.x -= scroll * dt;
  world.lastSpawnX -= scroll * dt;
  while (world.lastSpawnX < 1350) spawnAhead(world);
  world.entities = world.entities.filter((e) => e.x + e.w > -80);

  // --- farmer pursuit ------------------------------------------------------
  if (t.hidden) {
    f.gap = Math.min(420, f.gap + 12 * dt);
  } else {
    f.gap -= (baseSpeed - speed) * PX_PER_M * dt * 0.32;
    f.gap -= (f.gap > 250 ? 8 : 3.5) * dt; // the farmer never truly gives up
    if (f.gap < 170 && !f.spotted) {
      f.spotted = true;
      if (sfx) sfx.spotted();
      log(world, 'spotted');
    }
    if (f.gap > 240) f.spotted = false;
  }
  f.gap = Math.max(30, Math.min(420, f.gap));
  if (f.gap <= 32) {
    world.over = 'caught';
    world.overReason = 'The farmer grabbed you by the tail feathers.';
    log(world, 'caught:farmer');
    return;
  }

  // --- farmer throws a carving knife ---------------------------------------
  f.throwT -= dt;
  if (f.throwT <= 0 && !t.hidden && f.gap < 430 && world.distance > 120) {
    const fx = t.x - f.gap;
    world.knives.push({
      x: fx + 30, y: GROUND_Y - 120, vx: 560, vy: -300, rot: 0, vr: 9, kind: 'thrown',
    });
    f.throwT = 3.8 - world.zone * 0.4 + world.rng.range(0, 1.4);
    if (sfx) sfx.whoosh();
    log(world, 'knife-thrown');
  }
  // --- knife rain over the kitchen -----------------------------------------
  if (world.zone === 2) {
    world.rainT -= dt;
    if (world.rainT <= 0) {
      world.knives.push({
        x: world.rng.range(520, 1220), y: -30, vx: world.rng.range(-30, 30),
        vy: world.rng.range(360, 430), rot: 0, vr: 7, kind: 'rain',
      });
      world.rainT = world.rng.range(1.6, 2.6);
      if (sfx) sfx.whoosh();
    }
  }
  for (const k of world.knives) {
    k.vy += k.kind === 'thrown' ? 900 * dt : 60 * dt;
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.rot += k.vr * dt;
  }
  world.knives = world.knives.filter((k) => k.y < GROUND_Y + 40 && k.x < 1360 && k.x > -80);

  // --- collisions -----------------------------------------------------------
  const box = turkeyBox(world);
  for (const e of world.entities) {
    if (e.passed) continue;
    const eb = { x: e.x, y: GROUND_Y - e.h - e.y, w: e.w, h: e.h };
    if (e.kind === 'corn') {
      if (boxesOverlap(box, eb)) {
        e.passed = true;
        world.corn += 1;
        world.score += 25;
        f.gap = Math.min(420, f.gap + 7);
        if (sfx) sfx.pickup();
      }
      continue;
    }
    if (e.kind === 'haystack') {
      if (!t.hidden && t.duck && boxesOverlap(box, eb)) {
        t.hidden = true;
        t.hiddenT = 1.6;
        f.searching = 1.6;
        if (sfx) sfx.hide();
        log(world, 'hide');
      }
      continue;
    }
    if (boxesOverlap(box, eb)) {
      e.passed = true;
      hurtTurkey(world, sfx, e.kind);
      if (world.over) return;
    } else if (e.x + e.w < box.x) {
      e.passed = true;
      world.score += 10; // clean dodge
      if (sfx) sfx.dodge();
    }
  }
  const kbox = { x: 0, y: 0, w: 34, h: 10 };
  for (const k of world.knives) {
    kbox.x = k.x - 17;
    kbox.y = k.y - 5;
    if (boxesOverlap(box, kbox)) {
      k.y = GROUND_Y + 100; // remove it
      hurtTurkey(world, sfx, 'knife');
      if (world.over) return;
    }
  }

  // --- escape! ---------------------------------------------------------------
  if (world.distance >= WORLD_LENGTH) {
    world.over = 'escaped';
    world.overReason = 'Through the forest gate — free!';
    world.score += 500 + world.hearts * 150;
    log(world, 'escaped');
  }
}
