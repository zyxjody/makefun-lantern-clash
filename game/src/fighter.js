// Lantern Clash — one fighter: physics, state machine and hitboxes.
// A fighter is always in exactly one state: idle, walk, jump, crouch,
// attack, block, hit, down or win. Attacks run on the move table from
// config.js: startup frames, active frames, recovery frames. Damage is
// applied by combat.js; this file only moves bodies and reports hitboxes.

import { MOVES, STAGE } from './config.js';

export class Fighter {
  constructor(def, x, facingRight) {
    this.def = def;
    this.name = def.name;
    this.x = x;
    this.y = STAGE.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facingRight = facingRight;
    this.health = 100;
    this.meter = 0;
    this.state = 'idle';
    this.stateTime = 0;
    this.attackName = null;
    this.attackHasHit = false;
    this.roundsWon = 0;
    this.onGround = true;
    this.blocking = false;
    this.walkPhase = 0;
    this.flash = 0;
  }

  get width() { return this.def.width; }
  get height() { return this.def.height * (this.state === 'crouch' ? 0.62 : 1); }
  get centerX() { return this.x; }
  get feetY() { return this.y; }
  get topY() { return this.y - this.height; }

  reset(x, facingRight) {
    this.x = x;
    this.y = STAGE.groundY;
    this.vx = 0; this.vy = 0;
    this.facingRight = facingRight;
    this.health = 100;
    this.meter = 0;
    this.state = 'idle';
    this.stateTime = 0;
    this.attackName = null;
    this.attackHasHit = false;
    this.onGround = true;
    this.blocking = false;
    this.flash = 0;
  }

  isBusy() {
    return ['attack', 'hit', 'down'].includes(this.state);
  }

  startAttack(name) {
    const move = MOVES[name];
    if (!move) return false;
    if (name === 'special' && this.meter < 25) return false;
    if (name === 'special') this.meter -= 25;
    this.state = 'attack';
    this.attackName = name;
    this.stateTime = 0;
    this.attackHasHit = false;
    this.vx = 0;
    return true;
  }

  takeHit(damage, push, blocked, sound) {
    if (this.state === 'down') return;
    if (blocked) {
      this.health = Math.max(0, this.health - 1);
      this.meter = Math.min(100, this.meter + 4);
      this.vx = (this.facingRight ? -1 : 1) * push * 0.35;
      this.state = 'hit';
      this.stateTime = 0;
      this.flash = 4;
      if (sound) sound.block();
      return;
    }
    this.health = Math.max(0, this.health - damage);
    this.meter = Math.min(100, this.meter + 7);
    this.vx = (this.facingRight ? -1 : 1) * push;
    this.state = 'hit';
    this.stateTime = 0;
    this.flash = 6;
    if (this.health <= 0) {
      this.state = 'down';
      this.stateTime = 0;
      this.vy = -7;
      this.onGround = false;
    }
  }

  // The attack's striking box, only while its active frames are running.
  attackBox() {
    if (this.state !== 'attack' || !this.attackName) return null;
    const move = MOVES[this.attackName];
    const elapsed = this.stateTime;
    if (elapsed < move.startup || elapsed >= move.startup + move.active) return null;
    const dir = this.facingRight ? 1 : -1;
    const reach = move.reach + (this.def.reachBonus || 0);
    const w = reach;
    const x0 = dir > 0 ? this.x + this.width * 0.32 : this.x - this.width * 0.32 - w;
    const h = move.height;
    const y0 = this.y - h - (this.state === 'jump' || !this.onGround ? 10 : 34);
    return { x: x0, y: y0, w, h, move, name: this.attackName };
  }

  // The body box other attacks test against.
  bodyBox() {
    const w = this.width * 0.86;
    return { x: this.x - w / 2, y: this.topY, w, h: this.height };
  }

  update(cmd, foe, dt) {
    this.stateTime += dt;
    if (this.flash > 0) this.flash -= dt;
    this.facingRight = foe.x >= this.x;

    if (this.state === 'down') {
      this.vy += STAGE.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= STAGE.groundY) { this.y = STAGE.groundY; this.vy = 0; this.onGround = true; }
      this.x += this.vx * dt;
      this.vx *= 0.86;
      return;
    }

    if (this.state === 'hit') {
      this.x += this.vx * dt;
      this.vx *= 0.82;
      if (this.stateTime >= 11) { this.state = 'idle'; this.stateTime = 0; }
      this.clampToStage();
      return;
    }

    if (this.state === 'attack') {
      const move = MOVES[this.attackName];
      const total = move.startup + move.active + move.recover;
      // A light lunge forward on heavy and special, so the reach is felt.
      if (this.attackName === 'heavy' && this.stateTime < move.startup) {
        this.x += (this.facingRight ? 1 : -1) * 1.6 * dt;
      }
      if (this.stateTime >= total) {
        this.state = 'idle';
        this.stateTime = 0;
        this.attackName = null;
      }
      this.clampToStage();
      return;
    }

    // Free states: idle / walk / jump / crouch / block.
    this.blocking = false;
    if (!this.onGround) {
      this.vy += STAGE.gravity * dt;
      this.y += this.vy * dt;
      this.x += this.vx * dt;
      if (this.y >= STAGE.groundY) {
        this.y = STAGE.groundY; this.vy = 0; this.onGround = true;
        this.state = 'idle'; this.stateTime = 0;
      }
      if (cmd.light && !this.attackName) this.startAttack('air');
      this.clampToStage();
      return;
    }

    if (cmd.jump) {
      this.vy = STAGE.jumpSpeed * this.def.jump;
      this.vx = cmd.move * this.def.walk * 0.7;
      this.onGround = false;
      this.state = 'jump';
      this.stateTime = 0;
      return;
    }
    if (cmd.crouch) {
      this.state = 'crouch';
      this.vx = 0;
      if (cmd.light) this.startAttack('jab');
      else if (cmd.heavy) this.startAttack('heavy');
      return;
    }
    if (cmd.block) {
      this.state = 'block';
      this.blocking = true;
      this.vx = 0;
      return;
    }
    if (cmd.light) { this.startAttack('jab'); return; }
    if (cmd.heavy) { this.startAttack('heavy'); return; }
    if (cmd.special) { this.startAttack('special'); return; }

    if (cmd.move !== 0) {
      this.state = 'walk';
      this.walkPhase += dt * 0.22;
      this.x += cmd.move * this.def.walk * dt;
    } else {
      this.state = 'idle';
    }
    this.clampToStage();
  }

  clampToStage() {
    this.x = Math.max(STAGE.leftWall, Math.min(STAGE.rightWall, this.x));
  }

  // Keep the two bodies from overlapping: push them apart on the ground.
  separateFrom(foe) {
    if (!this.onGround || !foe.onGround) return;
    const minGap = (this.width + foe.width) * 0.52;
    const gap = foe.x - this.x;
    if (Math.abs(gap) >= minGap) return;
    const push = (minGap - Math.abs(gap)) / 2;
    const dir = gap >= 0 ? 1 : -1;
    this.x -= dir * push;
    foe.x += dir * push;
    this.clampToStage();
    foe.clampToStage();
  }
}
