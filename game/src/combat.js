// Lantern Clash — combat resolution: projectiles, hit sparks, damage
// numbers, hit-stop and screen shake. The fighters own their bodies; this
// file owns everything that flies between them.

import { MOVES, STAGE, seededRandom } from './config.js';

export class Projectile {
  constructor(x, y, dir, owner, kind) {
    this.x = x;
    this.y = y;
    this.dir = dir;
    this.owner = owner;
    this.kind = kind; // 'ember' (koi) or 'feather' (crane)
    this.speed = MOVES.special.speed;
    this.damage = MOVES.special.damage;
    this.radius = 16;
    this.dead = false;
    this.spin = 0;
  }

  update() {
    this.x += this.dir * this.speed;
    this.spin += 0.3;
    if (this.x < 20 || this.x > STAGE.width - 20) this.dead = true;
  }
}

export class Particle {
  constructor(x, y, vx, vy, life, size, color, shape) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy;
    this.life = life; this.maxLife = life;
    this.size = size; this.color = color; this.shape = shape || 'dot';
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    this.vy += 0.22;
    this.vx *= 0.96;
    this.life -= 1;
  }
}

export class FloatText {
  constructor(x, y, text, color) {
    this.x = x; this.y = y; this.text = text; this.color = color; this.life = 42;
  }
  update() { this.y -= 0.9; this.life -= 1; }
}

export class Combat {
  constructor(sound) {
    this.sound = sound;
    this.projectiles = [];
    this.particles = [];
    this.texts = [];
    this.hitstop = 0;
    this.shake = 0;
    this.random = Math.random;
  }

  useSeed(seed) { this.random = seededRandom(seed); }

  burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = this.random() * Math.PI * 2;
      const v = (0.4 + this.random() * 0.6) * speed;
      const shapes = ['dot', 'spark', 'ember'];
      this.particles.push(new Particle(
        x, y, Math.cos(a) * v, Math.sin(a) * v - 1.5,
        18 + this.random() * 22, 2 + this.random() * 4, color,
        shapes[Math.floor(this.random() * shapes.length)],
      ));
    }
  }

  hitSpark(x, y, heavy) {
    this.burst(x, y, '#ffe9a8', heavy ? 22 : 12, heavy ? 7 : 5);
    this.burst(x, y, '#ff7a2f', heavy ? 12 : 6, heavy ? 5 : 3.5);
    this.shake = Math.max(this.shake, heavy ? 7 : 3);
  }

  spawnProjectile(fighter) {
    const dir = fighter.facingRight ? 1 : -1;
    const kind = fighter.def.id === 'koi' ? 'ember' : 'feather';
    const p = new Projectile(
      fighter.x + dir * (fighter.width * 0.6),
      fighter.y - fighter.height * 0.62,
      dir, fighter, kind,
    );
    this.projectiles.push(p);
    if (this.sound) this.sound.special();
  }

  // One frame of hit testing. Returns true when a hit landed (for hit-stop).
  resolve(a, b) {
    let landed = false;
    for (const [attacker, defender] of [[a, b], [b, a]]) {
      if (attacker.state !== 'attack' || attacker.attackHasHit) continue;
      const box = attacker.attackBox();
      if (!box) continue;
      if (attacker.attackName === 'special') {
        // The special's damage is the projectile, spawned once at startup.
        if (attacker.stateTime === MOVES.special.startup && !attacker.attackHasHit) {
          attacker.attackHasHit = true;
          this.spawnProjectile(attacker);
        }
        continue;
      }
      const body = defender.bodyBox();
      const hit = box.x < body.x + body.w && box.x + box.w > body.x
        && box.y < body.y + body.h && box.y + box.h > body.y;
      if (!hit) continue;
      attacker.attackHasHit = true;
      const move = box.move;
      const heavy = attacker.attackName === 'heavy';
      const damage = Math.round((attacker.attackName === 'jab' ? attacker.def.jabDamage : attacker.def.heavyDamage) * attacker.def.damage);
      const blocked = defender.state === 'block' || defender.blocking;
      const midX = defender.x + (attacker.facingRight ? -defender.width * 0.4 : defender.width * 0.4);
      const midY = defender.y - defender.height * 0.6;
      if (blocked) {
        defender.takeHit(0, move.push, true, this.sound);
        this.burst(midX, midY, '#bfe8ff', 8, 4);
        this.texts.push(new FloatText(midX, midY - 18, 'BLOCK', '#bfe8ff'));
      } else {
        defender.takeHit(damage, move.push, false, this.sound);
        if (heavy) this.sound.heavyHit(); else this.sound.lightHit();
        this.hitSpark(midX, midY, heavy);
        this.texts.push(new FloatText(midX, midY - 18, String(damage), heavy ? '#ffb347' : '#ffffff'));
        attacker.meter = Math.min(100, attacker.meter + move.meter);
        this.hitstop = Math.max(this.hitstop, move.hitstop);
        landed = true;
      }
    }
    // Projectiles against bodies.
    for (const p of this.projectiles) {
      if (p.dead) continue;
      const target = p.owner === a ? b : a;
      const body = target.bodyBox();
      const hit = p.x + p.radius > body.x && p.x - p.radius < body.x + body.w
        && p.y + p.radius > body.y && p.y - p.radius < body.y + body.h;
      if (!hit) continue;
      p.dead = true;
      const blocked = target.state === 'block' || target.blocking;
      if (blocked) {
        target.takeHit(0, 3, true, this.sound);
        this.burst(p.x, p.y, '#bfe8ff', 8, 4);
      } else {
        target.takeHit(p.damage, 5, false, this.sound);
        this.sound.heavyHit();
        this.hitSpark(p.x, p.y, true);
        this.texts.push(new FloatText(p.x, p.y - 20, String(p.damage), '#ffb347'));
        this.hitstop = Math.max(this.hitstop, 6);
        landed = true;
      }
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);
    return landed;
  }

  update() {
    if (this.hitstop > 0) this.hitstop -= 1;
    if (this.shake > 0) this.shake *= 0.82;
    for (const p of this.projectiles) p.update();
    this.projectiles = this.projectiles.filter((p) => !p.dead);
    for (const part of this.particles) part.update();
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const t of this.texts) t.update();
    this.texts = this.texts.filter((t) => t.life > 0);
  }

  clear() {
    this.projectiles = [];
    this.particles = [];
    this.texts = [];
    this.hitstop = 0;
    this.shake = 0;
  }
}
