// Lantern Clash — everything drawn: the night festival stage, the two
// lantern spirits, projectiles, sparks, and the HUD. All art is vector
// shapes drawn in code; the game ships no image files at all.

import { PALETTE, STAGE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
    // Fixed stars so the sky never shimmers between screenshots.
    this.stars = [];
    let s = 12345;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 90; i++) {
      this.stars.push({ x: rnd() * STAGE.width, y: rnd() * 330, r: 0.6 + rnd() * 1.6, tw: rnd() * Math.PI * 2 });
    }
    this.lanterns = [];
    for (let i = 0; i < 7; i++) {
      this.lanterns.push({ x: 120 + i * 175, y: 150 + (i % 2) * 26, sway: i * 0.9 });
    }
  }

  drawBackground() {
    const { ctx } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, STAGE.height);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.45, PALETTE.skyMid);
    sky.addColorStop(0.72, PALETTE.skyLow);
    sky.addColorStop(1, PALETTE.river);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, STAGE.width, STAGE.height);

    for (const st of this.stars) {
      const a = 0.35 + 0.3 * Math.sin(this.time * 0.02 + st.tw);
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Moon and its halo.
    const moonGlow = ctx.createRadialGradient(1060, 120, 10, 1060, 120, 130);
    moonGlow.addColorStop(0, 'rgba(255, 233, 184, 0.55)');
    moonGlow.addColorStop(1, 'rgba(255, 233, 184, 0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(920, -20, 280, 280);
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(1060, 120, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 178, 120, 0.5)';
    ctx.beginPath(); ctx.arc(1042, 108, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1076, 138, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1068, 100, 5, 0, Math.PI * 2); ctx.fill();

    // Distant torii gate and pagoda silhouettes, pillars down to the river.
    ctx.fillStyle = 'rgba(20, 10, 40, 0.85)';
    ctx.fillRect(180, 300, 14, 170);
    ctx.fillRect(300, 300, 14, 170);
    ctx.fillRect(160, 288, 174, 16);
    ctx.fillRect(172, 262, 150, 12);
    ctx.fillRect(196, 232, 102, 10);
    ctx.fillRect(880, 330, 10, 140);
    ctx.fillRect(960, 330, 10, 140);
    ctx.fillRect(868, 320, 114, 10);
    // River with moonlight shimmer.
    ctx.fillStyle = '#1c1440';
    ctx.fillRect(0, 470, STAGE.width, 250);
    ctx.strokeStyle = 'rgba(255, 233, 184, 0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const y = 490 + i * 26;
      const off = Math.sin(this.time * 0.015 + i * 1.7) * 14;
      ctx.beginPath();
      ctx.moveTo(60 + off, y);
      ctx.lineTo(1220 + off, y);
      ctx.stroke();
    }
  }

  drawBridge() {
    const { ctx } = this;
    // Rope rails.
    ctx.strokeStyle = PALETTE.rope;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 512); ctx.quadraticCurveTo(640, 548, 1280, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 470); ctx.quadraticCurveTo(640, 500, 1280, 470); ctx.stroke();
    // Hanging paper lanterns on the rail.
    for (const L of this.lanterns) {
      const sway = Math.sin(this.time * 0.02 + L.sway) * 5;
      const x = L.x + sway;
      const glow = ctx.createRadialGradient(x, L.y + 30, 4, x, L.y + 30, 64);
      glow.addColorStop(0, 'rgba(255, 179, 71, 0.5)');
      glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 64, L.y - 34, 128, 128);
      ctx.strokeStyle = '#3a2412';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x, L.y); ctx.stroke();
      ctx.fillStyle = '#ff5a3c';
      ctx.beginPath(); ctx.ellipse(x, L.y + 26, 22, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.ellipse(x, L.y + 26, 22, 28, 0, -0.9, 0.9); ctx.fill();
      ctx.fillStyle = '#ff5a3c';
      ctx.fillRect(x - 8, L.y - 4, 16, 6);
      ctx.fillRect(x - 8, L.y + 48, 16, 6);
    }
    // Plank deck.
    ctx.fillStyle = PALETTE.bridgeDark;
    ctx.fillRect(0, STAGE.groundY, STAGE.width, STAGE.height - STAGE.groundY);
    for (let i = 0; i < 16; i++) {
      const x = i * 82;
      ctx.fillStyle = i % 2 ? PALETTE.plank : PALETTE.bridge;
      ctx.fillRect(x + 2, STAGE.groundY, 78, 34);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(x + 2, STAGE.groundY + 30, 78, 4);
    }
    ctx.fillStyle = 'rgba(255, 179, 71, 0.12)';
    ctx.fillRect(0, STAGE.groundY, STAGE.width, 6);
  }

  drawFighter(f) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(f.x, f.y);
    if (!f.facingRight) ctx.scale(-1, 1);
    const bob = f.state === 'idle' ? Math.sin(this.time * 0.06 + f.x * 0.01) * 3 : 0;
    const flash = f.flash > 0;
    if (f.state === 'down') {
      // Knocked out: lying flat along the deck, head away from the winner.
      ctx.rotate(f.facingRight ? 1.2 : -1.2);
      ctx.translate(0, -16);
    }
    if (f.def.id === 'koi') this.drawKoi(f, bob, flash);
    else this.drawCrane(f, bob, flash);
    ctx.restore();
  }

  drawKoi(f, bob, flash) {
    const { ctx } = this;
    const body = flash ? '#ffffff' : f.def.body;
    const belly = flash ? '#ffffff' : f.def.belly;
    const dark = flash ? '#ffffff' : f.def.dark;
    const crouch = f.state === 'crouch' ? 0.72 : 1;
    const lean = f.state === 'attack' && f.attackName === 'heavy' ? 0.22
      : f.state === 'hit' ? -0.22 : f.state === 'block' ? -0.08 : 0;
    ctx.rotate(lean);
    ctx.translate(0, bob);
    ctx.scale(1, crouch);
    // Flowing tail fin.
    const wave = Math.sin(this.time * 0.12) * 8;
    ctx.fillStyle = f.def.accent;
    ctx.beginPath();
    ctx.moveTo(-18, -58);
    ctx.quadraticCurveTo(-78, -78 + wave, -96, -30 + wave);
    ctx.quadraticCurveTo(-70, -18, -52, -34);
    ctx.quadraticCurveTo(-66, -6 + wave, -44, -26);
    ctx.closePath();
    ctx.fill();
    // Body: a round koi with a cream belly.
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, -58, 34, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.ellipse(6, -44, 22, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dorsal fin.
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(-8, -102);
    ctx.quadraticCurveTo(6, -124, 18, -102);
    ctx.closePath();
    ctx.fill();
    // Whiskers.
    ctx.strokeStyle = dark;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(28, -66); ctx.quadraticCurveTo(48, -60, 56, -48 + wave * 0.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(28, -56); ctx.quadraticCurveTo(46, -52, 52, -40 + wave * 0.4); ctx.stroke();
    // Eye and determined brow.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(18, -78, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a0e08';
    ctx.beginPath(); ctx.arc(20, -78, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(10, -90); ctx.lineTo(26, -86); ctx.stroke();
    // Attack fin: a striking arm-fin that extends on jab / heavy.
    if (f.state === 'attack') {
      const ext = f.attackName === 'heavy' ? 78 : 52;
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(30 + ext / 2, -62, ext / 2, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = f.def.glow;
      ctx.beginPath(); ctx.arc(30 + ext, -62, 7, 0, Math.PI * 2); ctx.fill();
    }
    if (f.state === 'block') {
      ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
      ctx.beginPath(); ctx.ellipse(38, -58, 10, 34, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (f.state === 'win') {
      ctx.fillStyle = f.def.glow;
      ctx.beginPath(); ctx.ellipse(-6, -118, 10, 22, -0.3, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawCrane(f, bob, flash) {
    const { ctx } = this;
    const body = flash ? '#ffffff' : f.def.body;
    const belly = flash ? '#ffffff' : f.def.belly;
    const dark = flash ? '#ffffff' : f.def.dark;
    const crouch = f.state === 'crouch' ? 0.7 : 1;
    const lean = f.state === 'attack' && f.attackName === 'heavy' ? 0.2
      : f.state === 'hit' ? -0.2 : f.state === 'block' ? -0.06 : 0;
    ctx.rotate(lean);
    ctx.translate(0, bob);
    ctx.scale(1, crouch);
    const flap = Math.sin(this.time * 0.1) * 6;
    // Long legs.
    ctx.strokeStyle = dark;
    ctx.lineWidth = 4;
    const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 10 : 0;
    ctx.beginPath(); ctx.moveTo(-8, -52); ctx.lineTo(-12 + step, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(12 - step, 0); ctx.stroke();
    // Wing, swept back; raised high on a special.
    const wingUp = f.state === 'attack' && f.attackName === 'special' ? -34 : 0;
    ctx.fillStyle = f.def.accent;
    ctx.beginPath();
    ctx.moveTo(-6, -96);
    ctx.quadraticCurveTo(-58, -110 + flap + wingUp, -78, -58 + wingUp);
    ctx.quadraticCurveTo(-44, -52, -20, -66);
    ctx.closePath();
    ctx.fill();
    // Slim body.
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, -78, 24, 42, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.ellipse(6, -70, 14, 30, 0.12, 0, Math.PI * 2);
    ctx.fill();
    // Long neck and beak.
    ctx.strokeStyle = body;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, -112);
    ctx.quadraticCurveTo(26, -138, 34, -152);
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(34, -156);
    ctx.lineTo(58, -148);
    ctx.lineTo(34, -144);
    ctx.closePath();
    ctx.fill();
    // Red crown and eye.
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(26, -154, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a0e08';
    ctx.beginPath(); ctx.arc(30, -150, 3, 0, Math.PI * 2); ctx.fill();
    // Striking wing edge on jab / heavy.
    if (f.state === 'attack') {
      const ext = f.attackName === 'heavy' ? 84 : 56;
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(24 + ext / 2, -84, ext / 2, 9, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = f.def.glow;
      ctx.beginPath(); ctx.arc(24 + ext, -84, 6, 0, Math.PI * 2); ctx.fill();
    }
    if (f.state === 'block') {
      ctx.fillStyle = 'rgba(174, 230, 255, 0.85)';
      ctx.beginPath(); ctx.ellipse(34, -80, 9, 36, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (f.state === 'win') {
      ctx.fillStyle = f.def.glow;
      ctx.beginPath(); ctx.ellipse(-14, -128, 12, 26, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawProjectile(p) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.kind === 'ember') {
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
      glow.addColorStop(0, 'rgba(255, 180, 80, 0.9)');
      glow.addColorStop(1, 'rgba(255, 122, 47, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-34, -34, 68, 68);
      ctx.fillStyle = '#ff7a2f';
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.beginPath(); ctx.arc(-3, -3, 4, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.rotate(p.spin);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
      glow.addColorStop(0, 'rgba(127, 212, 255, 0.85)');
      glow.addColorStop(1, 'rgba(127, 212, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-32, -32, 64, 64);
      ctx.fillStyle = '#eaf6ff';
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.quadraticCurveTo(0, -12, 20, 0);
      ctx.quadraticCurveTo(0, 12, -18, 0);
      ctx.fill();
      ctx.strokeStyle = '#5b7fa6';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(18, 0); ctx.stroke();
    }
    ctx.restore();
  }

  drawParticles(particles, texts) {
    const { ctx } = this;
    for (const p of particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.shape === 'spark') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 0.4);
        ctx.fillRect(-p.size, -1.4, p.size * 2, 2.8);
        ctx.fillRect(-1.4, -p.size, 2.8, p.size * 2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const t of texts) {
      ctx.globalAlpha = Math.min(1, t.life / 20);
      ctx.font = '900 26px Arial, sans-serif';
      ctx.fillStyle = t.color;
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 4;
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  drawHud(p1, p2, timer, round, phase) {
    const { ctx } = this;
    const barW = 480;
    const barH = 26;
    const y = 30;
    // Name plates.
    ctx.textAlign = 'left';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`${p1.name} · ${p1.def.title}`, 60, y - 8);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#aee6ff';
    ctx.fillText(`${p2.name} · ${p2.def.title}`, 1220, y - 8);
    // Health bars with a dark backing and a white chip-damage edge.
    this.healthBar(60, y, barW, barH, p1.health / 100, '#ff5a3c', '#ffb347', false);
    this.healthBar(1220 - barW, y, barW, barH, p2.health / 100, '#4aa8ff', '#7fd4ff', true);
    // Timer disc.
    ctx.fillStyle = '#241a4d';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(640, y + 14, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = '900 30px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.max(0, Math.ceil(timer))), 640, y + 25);
    ctx.font = '700 13px Arial, sans-serif';
    ctx.fillStyle = '#d9c8ff';
    ctx.fillText(`ROUND ${round}`, 640, y + 62);
    // Round pips.
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = i < p1.roundsWon ? '#ffb347' : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc(80 + i * 26, y + 52, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i < p2.roundsWon ? '#7fd4ff' : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc(1200 - i * 26, y + 52, 9, 0, Math.PI * 2); ctx.fill();
    }
    // Super meters, bottom corners.
    this.meterBar(60, 668, 300, 14, p1.meter / 100, '#ffb347', 'P1 METER — H for EMBER ORB');
    this.meterBar(920, 668, 300, 14, p2.meter / 100, '#7fd4ff', 'P2 METER — \' for FEATHER DART');
    if (phase === 'fight') {
      ctx.font = '600 14px Arial, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.textAlign = 'center';
      ctx.fillText('Hold AWAY from your rival to block · R rematch · M sound', 640, 700);
    }
  }

  healthBar(x, y, w, h, frac, color, edge, fromRight) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(10, 6, 26, 0.85)';
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 8);
    ctx.fill();
    ctx.fillStyle = '#3a1030';
    roundRect(ctx, x, y, w, h, 6);
    ctx.fill();
    const fillW = Math.max(0, w * frac);
    const fx = fromRight ? x + w - fillW : x;
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, edge);
    grad.addColorStop(1, color);
    ctx.fillStyle = grad;
    roundRect(ctx, fx, y, fillW, h, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, w, h, 6);
    ctx.stroke();
  }

  meterBar(x, y, w, h, frac, color, label) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(10, 6, 26, 0.8)';
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 7);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.35 + 0.65 * frac;
    roundRect(ctx, x, y, Math.max(0, w * frac), h, 5);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = '700 11px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.textAlign = 'left';
    ctx.fillText(label, x, y - 8);
  }

  banner(main, sub, color) {
    const { ctx } = this;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 18;
    ctx.font = '900 92px Arial, sans-serif';
    ctx.fillStyle = color || '#ffd166';
    ctx.strokeStyle = 'rgba(20,8,40,0.9)';
    ctx.lineWidth = 10;
    ctx.strokeText(main, 640, 330);
    ctx.fillText(main, 640, 330);
    if (sub) {
      ctx.font = '700 28px Arial, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.strokeText(sub, 640, 384);
      ctx.fillText(sub, 640, 384);
    }
    ctx.restore();
  }

  drawTitle(p1, p2) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(12, 6, 30, 0.45)';
    ctx.fillRect(0, 0, STAGE.width, STAGE.height);
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(255, 122, 47, 0.8)';
    ctx.shadowBlur = 26;
    ctx.font = '900 96px Arial, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('LANTERN CLASH', 640, 168);
    ctx.shadowBlur = 0;
    ctx.font = '700 30px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('KOI  vs  CRANE  —  a duel on the festival bridge', 640, 214);
    ctx.font = '600 19px Arial, sans-serif';
    ctx.fillStyle = '#e8ddff';
    ctx.fillText('P1  A/D move · W jump · S crouch · F light · G heavy · H ember orb', 640, 258);
    ctx.fillText('P2  ←/→ move · ↑ jump · ↓ crouch · , light · / heavy · \' feather dart', 640, 288);
    ctx.fillText('Hold AWAY from your rival to block · Best of 3 · 60 seconds a round', 640, 318);
    ctx.font = '900 30px Arial, sans-serif';
    ctx.fillStyle = '#ffb347';
    const pulse = 0.65 + 0.35 * Math.sin(this.time * 0.08);
    ctx.globalAlpha = pulse;
    ctx.fillText('PRESS ENTER OR CLICK TO FIGHT', 640, 648);
    ctx.globalAlpha = 1;
    ctx.font = '600 15px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText('No second player? Player 2 is played by the CPU until you touch its keys.', 640, 616);
  }

  drawWinner(winnerName, sub) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(12, 6, 30, 0.5)';
    ctx.fillRect(0, 0, STAGE.width, STAGE.height);
    this.banner(`${winnerName} WINS`, sub, '#ffd166');
    ctx.textAlign = 'center';
    ctx.font = '700 24px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('Press R or Enter for a rematch', 640, 440);
  }
}
