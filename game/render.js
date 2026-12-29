// render.js — every pixel of Gobble Dash is drawn here on one canvas:
// the autumn farmyard, barn and kitchen, Tom the turkey, the chasing farmer,
// the oven and the carving knives, the HUD, and the title / end screens.
import { GROUND_Y, WORLD_LENGTH, ZONE_NAMES } from './world.js';

const W = 1280;
const H = 720;

function skyGradient(ctx, zone) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  if (zone === 0) {
    g.addColorStop(0, '#7ec8e3');
    g.addColorStop(0.6, '#cfeeda');
    g.addColorStop(1, '#ffe8b3');
  } else if (zone === 1) {
    g.addColorStop(0, '#8a5a33');
    g.addColorStop(0.6, '#a9743f');
    g.addColorStop(1, '#c98f4e');
  } else {
    g.addColorStop(0, '#f7d9a0');
    g.addColorStop(0.6, '#f2b879');
    g.addColorStop(1, '#e08e4f');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, GROUND_Y);
}

function drawClouds(ctx, scroll, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const clouds = [120, 420, 760, 1050];
  for (let i = 0; i < clouds.length; i++) {
    const x = (((clouds[i] - scroll * 0.15 + t * 4) % 1500) + 1500) % 1500 - 110;
    const y = 60 + i * 38;
    ctx.beginPath();
    ctx.ellipse(x, y, 70, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 40, y + 6, 50, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 45, y + 8, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFarmBackdrop(ctx, scroll) {
  // Distant red barn and windmill, scrolling slowly.
  const bx = 900 - ((scroll * 0.25) % 1600);
  ctx.fillStyle = '#b3402e';
  ctx.fillRect(bx, 380, 220, 220);
  ctx.fillStyle = '#7e2a1e';
  ctx.beginPath();
  ctx.moveTo(bx - 15, 382);
  ctx.lineTo(bx + 110, 300);
  ctx.lineTo(bx + 235, 382);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(bx + 88, 470, 44, 90);
  ctx.strokeStyle = '#f5e6c8';
  ctx.lineWidth = 4;
  ctx.strokeRect(bx + 88, 470, 44, 90);
  // Windmill.
  const wx = 300 - ((scroll * 0.25 + 800) % 1600);
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(wx - 40, GROUND_Y);
  ctx.lineTo(wx, 330);
  ctx.moveTo(wx + 40, GROUND_Y);
  ctx.lineTo(wx, 330);
  ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.arc(wx, 330, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f5e6c8';
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + scroll * 0.0004;
    ctx.beginPath();
    ctx.moveTo(wx, 330);
    ctx.lineTo(wx + Math.cos(a) * 70, 330 + Math.sin(a) * 70);
    ctx.stroke();
  }
  // Fence posts scrolling at mid speed.
  ctx.fillStyle = '#8a5a33';
  const start = -((scroll * 0.5) % 120);
  for (let x = start; x < W; x += 120) {
    ctx.fillRect(x, 540, 10, 60);
    ctx.fillRect(x - 4, 532, 18, 10);
  }
  ctx.fillRect(0, 556, W, 8);
  ctx.fillRect(0, 578, W, 6);
}

function drawBarnBackdrop(ctx, scroll) {
  ctx.fillStyle = '#5d3a1e';
  for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 4, GROUND_Y);
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(0, 120, W, 14);
  ctx.fillRect(0, 320, W, 14);
  // Hanging lanterns.
  for (let i = 0; i < 4; i++) {
    const x = 180 + i * 320 - ((scroll * 0.2) % 320);
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 90);
    ctx.stroke();
    ctx.fillStyle = '#ffca5f';
    ctx.beginPath();
    ctx.arc(x, 108, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,202,95,0.25)';
    ctx.beginPath();
    ctx.arc(x, 108, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hay piles on the floor.
  ctx.fillStyle = '#d9a441';
  for (let i = 0; i < 5; i++) {
    const x = 120 + i * 260 - ((scroll * 0.5) % 260);
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y - 8, 90, 26, 0, Math.PI, 0);
    ctx.fill();
  }
}

function drawKitchenBackdrop(ctx, scroll) {
  // Tiled wall.
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(0, 0, W, GROUND_Y);
  ctx.strokeStyle = '#d9b98c';
  ctx.lineWidth = 2;
  for (let y = 0; y < GROUND_Y; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let x = 0; x < W; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // Window with autumn trees outside.
  ctx.fillStyle = '#7ec8e3';
  ctx.fillRect(880, 90, 260, 200);
  ctx.fillStyle = '#e07840';
  ctx.beginPath();
  ctx.arc(1000, 250, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c65a2a';
  ctx.beginPath();
  ctx.arc(940, 270, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 10;
  ctx.strokeRect(880, 90, 260, 200);
  ctx.beginPath();
  ctx.moveTo(1010, 90);
  ctx.lineTo(1010, 290);
  ctx.moveTo(880, 190);
  ctx.lineTo(1140, 190);
  ctx.stroke();
  // Hanging pots and pans.
  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 150 - ((scroll * 0.15) % 150);
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 70);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? '#5b6066' : '#8a5a33';
    ctx.beginPath();
    ctx.arc(x, 96, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3f45';
    ctx.beginPath();
    ctx.arc(x, 96, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, zone, scroll) {
  if (zone === 0) {
    ctx.fillStyle = '#7fae4e';
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = '#6b9a3e';
    ctx.fillRect(0, GROUND_Y, W, 10);
    // Grass tufts and autumn leaves.
    const start = -((scroll) % 90);
    for (let x = start; x < W; x += 90) {
      ctx.strokeStyle = '#5d8a34';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 40);
      ctx.lineTo(x + 4, GROUND_Y + 26);
      ctx.moveTo(x + 12, GROUND_Y + 42);
      ctx.lineTo(x + 14, GROUND_Y + 28);
      ctx.stroke();
    }
    ctx.fillStyle = '#e07840';
    for (let i = 0; i < 8; i++) {
      const x = ((i * 173 + 60 - scroll * 1) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y + 80 + (i % 3) * 12, 9, 5, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (zone === 1) {
    ctx.fillStyle = '#a9743f';
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = '#8a5a33';
    for (let x = -((scroll) % 140); x < W; x += 140) ctx.fillRect(x, GROUND_Y, 6, H - GROUND_Y);
    ctx.fillStyle = '#d9a441';
    for (let i = 0; i < 6; i++) {
      const x = ((i * 211 + 40 - scroll) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y + 90, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Checkered kitchen floor.
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#e8d3ae' : '#c98f4e';
        ctx.fillRect(x * 80, GROUND_Y + y * 60, 80, 60);
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, GROUND_Y, W, 8);
  }
}

// ---------------------------------------------------------------- the turkey

export function drawTurkey(ctx, turkey, animT) {
  const t = turkey;
  if (t.hidden) {
    // Only tail feathers poke out of the haystack.
    ctx.save();
    ctx.translate(t.x + 10, GROUND_Y - 78);
    ctx.fillStyle = '#8a5a33';
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.rotate(i * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, -16, 9, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }
  const bob = t.onGround ? Math.sin(t.runPhase * 6) * 2 : 0;
  const squash = t.duck ? 0.62 : 1;
  const blink = t.invuln > 0 && Math.floor(animT * 14) % 2 === 0;
  ctx.save();
  ctx.translate(t.x, GROUND_Y - t.y + bob);
  if (t.stumble > 0) ctx.rotate(-0.18);
  ctx.scale(1, squash);
  if (blink) ctx.globalAlpha = 0.35;
  // Fanned tail feathers.
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-26, -46);
    ctx.rotate(i * 0.32 - 0.5);
    ctx.fillStyle = i % 2 ? '#a3652f' : '#7a4a22';
    ctx.beginPath();
    ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b25a';
    ctx.beginPath();
    ctx.ellipse(0, -40, 5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.ellipse(0, -34, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a9743f';
  ctx.beginPath();
  ctx.ellipse(4, -28, 24, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  const flap = t.onGround ? Math.sin(t.runPhase * 6) * 0.25 : -0.5;
  ctx.save();
  ctx.translate(-6, -36);
  ctx.rotate(flap);
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-8, 0, 18, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Legs.
  const step = t.onGround ? Math.sin(t.runPhase * 6) * 10 : 6;
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(8, -8);
  ctx.lineTo(8 - step, 0);
  ctx.stroke();
  // Head, beak, wattle, eye.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.arc(26, -62, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07840';
  ctx.beginPath();
  ctx.moveTo(38, -64);
  ctx.lineTo(54, -58);
  ctx.lineTo(38, -54);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d63a2f';
  ctx.beginPath();
  ctx.ellipse(34, -48, 5, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(30, -66, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- the farmer

export function drawFarmer(ctx, x, searching, animT) {
  const run = Math.sin(animT * 10) * 6;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  // Legs.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + run, 0);
  ctx.moveTo(10, -52);
  ctx.lineTo(10 - run, 0);
  ctx.stroke();
  // Overalls + shirt.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-16, -108, 40, 58);
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(-16, -78, 40, 30);
  ctx.fillRect(-14, -52, 12, 10);
  ctx.fillRect(8, -52, 12, 10);
  // Arms: one holds a pitchfork, one pumps while running.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(20, -96);
  ctx.lineTo(34, -70 - run * 0.4);
  ctx.stroke();
  // Head, beard, straw hat.
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath();
  ctx.arc(6, -122, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath();
  ctx.ellipse(2, -110, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0d060';
  ctx.beginPath();
  ctx.ellipse(6, -134, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -152, 28, 18);
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(12, -124, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Pitchfork.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(34, -60);
  ctx.lineTo(52, -150);
  ctx.stroke();
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(52 + i * 6, -150);
    ctx.lineTo(52 + i * 9, -172);
    ctx.stroke();
  }
  if (searching > 0) {
    ctx.fillStyle = '#1d1d1d';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('?', 44, -170);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- entities

function drawKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.rotate(k.rot);
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-14, -5);
  ctx.lineTo(-18, 0);
  ctx.lineTo(-14, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(-30, -4, 14, 8);
  ctx.restore();
}

function drawCorn(ctx, e, animT) {
  const bob = Math.sin(animT * 5 + e.x * 0.05) * 3;
  ctx.save();
  ctx.translate(e.x + 13, GROUND_Y - e.y - 15 + bob);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(i * 6 - 1, -10, 2, 20);
  }
  ctx.fillStyle = '#5d8a34';
  ctx.beginPath();
  ctx.ellipse(0, 14, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEntity(ctx, e, animT) {
  const top = GROUND_Y - e.h - e.y;
  if (e.kind === 'corn') {
    drawCorn(ctx, e, animT);
    return;
  }
  if (e.kind === 'fence') {
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(e.x, top, 8, e.h);
    ctx.fillRect(e.x + e.w - 8, top, 8, e.h);
    ctx.fillRect(e.x - 6, top + 12, e.w + 12, 8);
    ctx.fillRect(e.x - 6, top + 36, e.w + 12, 8);
    return;
  }
  if (e.kind === 'haybale') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, GROUND_Y - e.h / 2, e.w / 2, e.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b07f2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, GROUND_Y - e.h / 2, e.w / 2 - 10, e.h / 2 - 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  if (e.kind === 'crate') {
    ctx.fillStyle = '#a9743f';
    ctx.fillRect(e.x, top, e.w, e.h);
    ctx.strokeStyle = '#7a4a26';
    ctx.lineWidth = 4;
    ctx.strokeRect(e.x + 2, top + 2, e.w - 4, e.h - 4);
    ctx.beginPath();
    ctx.moveTo(e.x, top);
    ctx.lineTo(e.x + e.w, top + e.h);
    ctx.moveTo(e.x + e.w, top);
    ctx.lineTo(e.x, top + e.h);
    ctx.stroke();
    return;
  }
  if (e.kind === 'pitchfork') {
    ctx.save();
    ctx.translate(e.x + e.w / 2, GROUND_Y);
    ctx.rotate(0.5);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -e.h);
    ctx.stroke();
    ctx.strokeStyle = '#c8c8c8';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 7, -e.h);
      ctx.lineTo(i * 10, -e.h - 18);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (e.kind === 'oven') {
    const glow = 0.5 + Math.sin(animT * 6) * 0.2;
    ctx.fillStyle = '#4a4d52';
    ctx.fillRect(e.x, top, e.w, e.h);
    ctx.fillStyle = '#6b6f75';
    ctx.fillRect(e.x + 8, top + 8, e.w - 16, e.h - 16);
    ctx.fillStyle = `rgba(255,${Math.floor(120 + glow * 80)},30,${0.75 + glow * 0.2})`;
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, top + e.h - 26, 42, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a2c2f';
    ctx.fillRect(e.x + 18, top + 14, e.w - 36, 22);
    ctx.fillStyle = '#ff5a2a';
    for (let i = 0; i < 3; i++) ctx.fillRect(e.x + 30 + i * 34, top + 20, 12, 10);
    ctx.strokeStyle = '#2a2c2f';
    ctx.lineWidth = 4;
    ctx.strokeRect(e.x + 8, top + 8, e.w - 16, e.h - 16);
    // Danger sign.
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath();
    ctx.moveTo(e.x + e.w / 2, top - 26);
    ctx.lineTo(e.x + e.w / 2 + 16, top + 2);
    ctx.lineTo(e.x + e.w / 2 - 16, top + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', e.x + e.w / 2, top - 2);
    ctx.textAlign = 'left';
    return;
  }
  if (e.kind === 'pot') {
    ctx.fillStyle = '#3a3f45';
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, top + 12, e.w / 2, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(e.x, top + 12, e.w, e.h - 12);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2 - 12, top + 8, 14, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (e.kind === 'puddle') {
    ctx.fillStyle = 'rgba(90,140,200,0.75)';
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, GROUND_Y - 6, e.w / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (e.kind === 'haystack') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(e.x, GROUND_Y);
    ctx.quadraticCurveTo(e.x + e.w / 2, top - 30, e.x + e.w, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b07f2a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(e.x + 14 + i * 20, GROUND_Y - 10);
      ctx.quadraticCurveTo(e.x + 20 + i * 20, GROUND_Y - 50, e.x + 26 + i * 20, GROUND_Y - 70);
      ctx.stroke();
    }
    ctx.fillStyle = '#1d1d1d';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff';
    ctx.strokeText('HIDE!  ↓', e.x + e.w / 2, top - 34);
    ctx.fillStyle = '#5d2f0e';
    ctx.fillText('HIDE!  ↓', e.x + e.w / 2, top - 34);
    ctx.textAlign = 'left';
  }
}

// ---------------------------------------------------------------- HUD

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#e63946' : 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-14, -4, -8, -14, 0, -6);
  ctx.bezierCurveTo(8, -14, 14, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

function drawHUD(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(20,16,10,0.55)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 24, 42);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffd23d';
  ctx.fillText(`🌽 ${world.corn}`, 24, 62 - 18 + 18);
  // Distance progress: farmyard -> barn -> kitchen -> forest gate.
  const barX = 420;
  const barW = 440;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(barX, 22, barW, 14);
  ctx.fillStyle = '#7fae4e';
  ctx.fillRect(barX, 22, barW * Math.min(1, world.distance / WORLD_LENGTH), 14);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, 22, barW, 14);
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(barX + (barW * i) / 3, 18);
    ctx.lineTo(barX + (barW * i) / 3, 40);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${ZONE_NAMES[world.zone]} — ${Math.floor(world.distance)} m / ${WORLD_LENGTH} m`, barX + barW / 2, 58);
  ctx.textAlign = 'left';
  // Turkey marker on the bar.
  const tx = barX + barW * Math.min(1, world.distance / WORLD_LENGTH);
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.arc(tx, 16, 8, 0, Math.PI * 2);
  ctx.fill();
  // Hearts.
  for (let i = 0; i < 3; i++) drawHeart(ctx, 1150 + i * 36, 34, i < world.hearts);
  // Farmer proximity meter (bottom-left).
  const gapFrac = Math.max(0, Math.min(1, (world.farmer.gap - 30) / 450));
  ctx.fillStyle = 'rgba(20,16,10,0.55)';
  ctx.fillRect(16, H - 56, 260, 40);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('FARMER', 28, H - 30);
  ctx.fillStyle = gapFrac > 0.5 ? '#7fae4e' : gapFrac > 0.25 ? '#ffd23d' : '#e63946';
  ctx.fillRect(110, H - 44, 150 * gapFrac, 16);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(110, H - 44, 150, 16);
  // Controls hint.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('↑/Space jump   ↓ hide in hay   ← → speed   M mute', W - 20, H - 24);
  ctx.textAlign = 'left';
  // Zone banner.
  if (world.bannerT > 0) {
    const a = Math.min(1, world.bannerT);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(20,16,10,0.6)';
    ctx.fillRect(0, 150, W, 110);
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.banner, W / 2, 200);
    ctx.fillStyle = '#fff';
    ctx.font = '24px sans-serif';
    ctx.fillText(world.bannerSub, W / 2, 238);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

// ---------------------------------------------------------------- screens

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20,14,8,0.78)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffd23d';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

export function drawTitle(ctx, animT, best) {
  skyGradient(ctx, 0);
  drawClouds(ctx, 0, animT);
  drawFarmBackdrop(ctx, 0);
  drawGround(ctx, 0, 0);
  // Hero turkey and farmer, posed.
  drawTurkey(ctx, { x: 420, y: 0, vy: 0, onGround: true, duck: false, hidden: false, hiddenT: 0, stumble: 0, invuln: 0, runPhase: animT }, animT);
  drawFarmer(ctx, 150, 0, animT);
  // Corn decorations.
  drawCorn(ctx, { x: 900, y: 34, w: 26, h: 30 }, animT);
  drawCorn(ctx, { x: 960, y: 34, w: 26, h: 30 }, animT);
  drawCorn(ctx, { x: 1020, y: 150, w: 26, h: 30 }, animT);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d2f0e';
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText('GOBBLE DASH', W / 2 + 4, 164);
  ctx.fillStyle = '#ffd23d';
  ctx.fillText('GOBBLE DASH', W / 2, 160);
  ctx.save();
  ctx.shadowColor = 'rgba(93,47,14,0.55)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('The Great Thanksgiving Escape', W / 2, 208);
  ctx.restore();
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#5d2f0e';
  ctx.fillText('Tom the turkey is on the menu tonight. Run the farmyard, the barn', W / 2, 258);
  ctx.fillText('and the kitchen — dodge the oven, duck the carving knives, and', W / 2, 288);
  ctx.fillText('reach the forest gate before the farmer catches you!', W / 2, 318);

  panel(ctx, 340, 350, 600, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('HOW TO PLAY', W / 2, 384);
  ctx.font = '20px sans-serif';
  ctx.fillText('↑ / Space — jump      ↓ — duck & hide in haystacks', W / 2, 418);
  ctx.fillText('← → — slow down / sprint      Grab corn for points', W / 2, 448);
  ctx.fillText('3 hearts. If the farmer closes in — you are dinner.', W / 2, 478);

  const pulse = 0.7 + Math.sin(animT * 4) * 0.3;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('▶  PRESS ENTER OR CLICK TO RUN', W / 2, 566);
  ctx.restore();
  if (best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Best escape score: ${best}`, W / 2, 606);
  }
  ctx.font = '15px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('A 100% original game — art, sounds and music made for this bounty. M — mute.', W / 2, 690);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, world, best, animT) {
  const escaped = world.over === 'escaped';
  // Dim the field behind the panel.
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 100, 700, 500);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#7ddc7d' : '#ff6b5e';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', W / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.fillText(
    escaped ? 'Tom slipped through the forest gate — free!' : world.overReason || 'The farmer caught you.',
    W / 2,
    234,
  );
  ctx.fillText(
    escaped ? 'No turkey dinner tonight. The farm is far behind.' : 'Thanksgiving dinner is served… and it is you.',
    W / 2,
    266,
  );
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffd23d';
  ctx.fillText('— SCORE —', W / 2, 320);
  ctx.fillStyle = '#fff';
  ctx.font = '22px sans-serif';
  ctx.fillText(`Distance run: ${Math.floor(world.distance)} m`, W / 2, 356);
  ctx.fillText(`Corn collected: ${world.corn}  (+${world.corn * 25})`, W / 2, 388);
  ctx.fillText(`Hearts left: ${world.hearts}  (+${escaped ? world.hearts * 150 : 0})`, W / 2, 420);
  if (escaped) ctx.fillText('Escape bonus: +500', W / 2, 452);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillStyle = '#ffd23d';
  ctx.fillText(`TOTAL: ${Math.floor(world.score)}`, W / 2, 504);
  if (Math.floor(world.score) >= best && best > 0) {
    ctx.fillStyle = '#7ddc7d';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('★ NEW BEST SCORE ★', W / 2, 536);
  }
  const pulse = 0.7 + Math.sin(animT * 4) * 0.3;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press R or click to run again', W / 2, 572);
  ctx.restore();
  ctx.textAlign = 'left';
}

// ---------------------------------------------------------------- main render

export function render(ctx, view) {
  const { screen, world, animT } = view;
  ctx.clearRect(0, 0, W, H);
  if (screen === 'title') {
    drawTitle(ctx, animT, view.best || 0);
    return;
  }
  const zone = world.zone;
  const scroll = world.distance * 38;
  skyGradient(ctx, zone);
  if (zone === 0) drawClouds(ctx, scroll, animT);
  if (zone === 0) drawFarmBackdrop(ctx, scroll);
  if (zone === 1) drawBarnBackdrop(ctx, scroll);
  if (zone === 2) drawKitchenBackdrop(ctx, scroll);
  drawGround(ctx, zone, scroll);
  for (const e of world.entities) drawEntity(ctx, e, animT);
  for (const k of world.knives) drawKnife(ctx, k);
  // The farmer trails behind the turkey by his gap.
  drawFarmer(ctx, world.turkey.x - world.farmer.gap, world.farmer.searching, animT);
  drawTurkey(ctx, world.turkey, animT);
  drawHUD(ctx, world);
  if (screen === 'caught' || screen === 'escaped') drawEnd(ctx, world, view.best || 0, animT);
}
