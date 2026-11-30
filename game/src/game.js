// Lantern Clash — the match: states, timer, rounds, the CPU opponent and
// the screenshot presets. States: title → intro → fight → roundEnd →
// intro … → matchEnd. The fixed timestep keeps the fight at 60 Hz.

import { CONTROLS, FIGHTERS, MOVES, STAGE } from './config.js';
import { Fighter } from './fighter.js';
import { Combat } from './combat.js';
import { Renderer } from './render.js';
import { SoundEngine } from './audio.js';
import { Input } from './input.js';

const STEP = 1; // one fixed update per animation frame (60 Hz)

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.render = new Renderer(canvas);
    this.sound = new SoundEngine();
    this.input = new Input();
    this.combat = new Combat(this.sound);
    this.p1 = new Fighter(FIGHTERS.koi, 420, true);
    this.p2 = new Fighter(FIGHTERS.crane, 860, false);
    this.phase = 'title';
    this.phaseTime = 0;
    this.round = 1;
    this.timer = STAGE.roundTime;
    this.banner = null;
    this.bannerTime = 0;
    this.winner = null;
    this.cpuActive = true;
    this.cpuThink = 0;
    this.cpuPlan = { move: 0, jump: false, light: false, heavy: false, special: false, block: false };
    this.shot = null;
    this.frozen = false;
    this.input.onFirstGesture = () => this.sound.unlock();
    canvas.addEventListener('mousedown', () => {
      this.sound.unlock();
      if (this.phase === 'title') this.startMatch();
      else if (this.phase === 'matchEnd') this.startMatch();
    });
  }

  showBanner(main, sub, color) {
    this.banner = { main, sub, color };
    this.bannerTime = 0;
  }

  startMatch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.startRound();
  }

  startRound() {
    this.p1.reset(420, true);
    this.p2.reset(860, false);
    this.combat.clear();
    this.timer = STAGE.roundTime;
    this.phase = 'intro';
    this.phaseTime = 0;
    this.winner = null;
    this.showBanner(`ROUND ${this.round}`, `${this.p1.name}  vs  ${this.p2.name}`, '#ffd166');
  }

  endRound(winner, reason) {
    winner.roundsWon += 1;
    this.winner = winner;
    this.phase = 'roundEnd';
    this.phaseTime = 0;
    if (winner.roundsWon >= STAGE.roundsToWin) {
      this.phase = 'matchEnd';
      this.sound.win();
    } else {
      this.sound.ko();
    }
    if (reason === 'ko') this.showBanner('K.O.!', `${winner.name} takes the round`, '#ff5a3c');
    else this.showBanner('TIME UP', `${winner.name} takes the round`, '#ffd166');
  }

  // A simple CPU for Player 2: walk in, strike in range, block sometimes
  // when the rival winds up, jump now and then, spend meter at mid range.
  cpuCommand() {
    const me = this.p2;
    const foe = this.p1;
    this.cpuThink -= 1;
    if (this.cpuThink <= 0) {
      this.cpuThink = 14 + Math.floor(Math.random() * 22);
      const gap = Math.abs(foe.x - me.x);
      const dir = foe.x > me.x ? 1 : -1;
      const plan = { move: 0, jump: false, light: false, heavy: false, special: false, block: false, crouch: false };
      if (foe.state === 'attack' && foe.stateTime < 10 && gap < 190 && Math.random() < 0.45) {
        plan.block = true;
      } else if (gap > 150) {
        plan.move = dir;
        if (Math.random() < 0.1) plan.jump = true;
      } else if (gap > 95) {
        plan.move = dir;
        if (Math.random() < 0.3) plan.heavy = true;
        else if (Math.random() < 0.5) plan.light = true;
      } else {
        const r = Math.random();
        if (r < 0.42) plan.light = true;
        else if (r < 0.62) plan.heavy = true;
        else if (r < 0.72) plan.block = true;
        else if (r < 0.8) plan.move = -dir;
      }
      if (me.meter >= 25 && gap > 160 && gap < 520 && Math.random() < 0.5) plan.special = true;
      this.cpuPlan = plan;
    }
    const p = this.cpuPlan;
    return {
      move: p.move, jump: p.jump, crouch: p.crouch,
      block: p.block, light: p.light, heavy: p.heavy, special: p.special,
    };
  }

  update() {
    this.phaseTime += STEP;
    if (this.banner) this.bannerTime += STEP;
    this.render.time += STEP;

    if (this.frozen) return;

    if (this.input.wasPressed('Enter') || this.input.wasPressed('Space')) {
      this.sound.unlock();
      if (this.phase === 'title' || this.phase === 'matchEnd') this.startMatch();
    }
    if (this.input.wasPressed('KeyR') && this.phase !== 'title') this.startMatch();
    if (this.input.wasPressed('KeyM')) this.sound.setMuted(!this.sound.muted);

    if (this.phase === 'title') {
      // Idle sway on the title screen: the fighters breathe, nothing fights.
      this.p1.update({ move: 0, jump: false, crouch: false, block: false, light: false, heavy: false, special: false }, this.p2, 0);
      this.p2.update({ move: 0, jump: false, crouch: false, block: false, light: false, heavy: false, special: false }, this.p1, 0);
      this.input.endFrame();
      return;
    }

    if (this.phase === 'intro') {
      if (this.phaseTime > 95) {
        this.phase = 'fight';
        this.phaseTime = 0;
        this.showBanner('FIGHT!', null, '#ff5a3c');
        this.sound.roundStart();
      }
      this.input.endFrame();
      return;
    }

    if (this.phase === 'roundEnd') {
      this.combat.update();
      if (this.phaseTime > 150) {
        this.round += 1;
        this.startRound();
      }
      this.input.endFrame();
      return;
    }

    if (this.phase === 'matchEnd') {
      this.combat.update();
      if (this.winner) {
        this.winner.state = 'win';
        this.winner.stateTime += STEP;
      }
      this.input.endFrame();
      return;
    }

    // --- fight ---
    if (this.input.p2Touched) this.cpuActive = false;
    const c1 = this.input.readPlayer(CONTROLS.p1, this.p1.facingRight);
    const c2 = this.cpuActive ? this.cpuCommand() : this.input.readPlayer(CONTROLS.p2, this.p2.facingRight);

    // One-frame attack edges from the CPU plan must not repeat every frame.
    if (this.cpuActive) {
      this.cpuPlan.light = false;
      this.cpuPlan.heavy = false;
      this.cpuPlan.special = false;
      this.cpuPlan.jump = false;
    }

    if (this.combat.hitstop > 0) {
      this.combat.update();
      this.input.endFrame();
      return;
    }

    this.p1.update(c1, this.p2, STEP);
    this.p2.update(c2, this.p1, STEP);
    this.p1.separateFrom(this.p2);
    this.combat.resolve(this.p1, this.p2);
    this.combat.update();

    // Round timer, one second per 60 frames.
    if (this.phaseTime % 60 === 0) this.timer -= 1;
    if (this.timer <= 0) {
      this.timer = 0;
      const winner = this.p1.health === this.p2.health
        ? (this.p1.meter >= this.p2.meter ? this.p1 : this.p2)
        : (this.p1.health > this.p2.health ? this.p1 : this.p2);
      this.endRound(winner, 'time');
    } else if (this.p1.health <= 0 || this.p2.health <= 0) {
      const winner = this.p1.health > 0 ? this.p1 : this.p2;
      this.endRound(winner, 'ko');
    }
    this.input.endFrame();
  }

  draw() {
    const { ctx } = this.render;
    const shakeX = this.combat.shake > 0.4 ? (Math.random() - 0.5) * this.combat.shake : 0;
    const shakeY = this.combat.shake > 0.4 ? (Math.random() - 0.5) * this.combat.shake : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);
    this.render.drawBackground();
    this.render.drawBridge();
    this.render.drawFighter(this.p1);
    this.render.drawFighter(this.p2);
    for (const p of this.combat.projectiles) this.render.drawProjectile(p);
    this.render.drawParticles(this.combat.particles, this.combat.texts);
    this.render.drawHud(this.p1, this.p2, this.timer, this.round, this.phase);
    if (this.banner && this.bannerTime < 100) {
      this.render.banner(this.banner.main, this.banner.sub, this.banner.color);
    }
    if (this.phase === 'title') this.render.drawTitle(this.p1, this.p2);
    if (this.phase === 'matchEnd' && this.winner) {
      this.render.drawWinner(this.winner.name, `${this.winner.def.title} · ${this.winner.roundsWon} – ${this.winner === this.p1 ? this.p2.roundsWon : this.p1.roundsWon}`);
    }
    ctx.restore();
  }

  // Screenshot presets: deterministic frozen frames rendered by the game's
  // own code, chosen with ?shot=title|fight|special|ko (and ?seed= for the
  // particle random). Used only to take the entry's screenshots.
  applyShot(name, seed) {
    this.shot = name;
    this.combat.useSeed(seed || 7);
    this.cpuActive = false;
    if (name === 'title') {
      this.phase = 'title';
      this.p1.reset(430, true);
      this.p2.reset(850, false);
      this.p1.state = 'idle';
      this.p2.state = 'idle';
    } else if (name === 'fight') {
      this.phase = 'fight';
      this.phaseTime = 30;
      this.timer = 42;
      this.round = 2;
      this.p1.reset(500, true);
      this.p2.reset(790, false);
      this.p1.health = 68; this.p1.meter = 55;
      this.p2.health = 41; this.p2.meter = 30;
      this.p1.roundsWon = 1; this.p2.roundsWon = 0;
      this.p2.state = 'attack'; this.p2.attackName = 'heavy'; this.p2.stateTime = MOVES.heavy.startup + 1;
      this.p1.state = 'attack'; this.p1.attackName = 'jab'; this.p1.stateTime = MOVES.jab.startup;
      this.combat.hitSpark(640, 470, true);
      this.combat.texts.push({ x: 640, y: 420, text: '12', color: '#ffb347', life: 40, update() { this.y -= 0.9; this.life -= 1; } });
    } else if (name === 'special') {
      this.phase = 'fight';
      this.phaseTime = 10;
      this.timer = 35;
      this.round = 1;
      this.p1.reset(430, true);
      this.p2.reset(850, false);
      this.p1.health = 82; this.p1.meter = 40;
      this.p2.health = 77; this.p2.meter = 45;
      this.p1.state = 'attack'; this.p1.attackName = 'special'; this.p1.stateTime = MOVES.special.startup + 2;
      this.p2.state = 'attack'; this.p2.attackName = 'special'; this.p2.stateTime = MOVES.special.startup + 2;
      this.combat.spawnProjectile(this.p1);
      this.combat.spawnProjectile(this.p2);
      this.combat.projectiles[0].x = 560;
      this.combat.projectiles[1].x = 720;
      this.combat.burst(640, 460, '#ffe9a8', 16, 5);
    } else if (name === 'ko') {
      this.phase = 'roundEnd';
      this.phaseTime = 40;
      this.timer = 18;
      this.round = 2;
      this.p1.reset(560, true);
      this.p2.reset(760, false);
      this.p1.health = 54; this.p1.meter = 80;
      this.p2.health = 0; this.p2.meter = 20;
      this.p1.roundsWon = 1; this.p2.roundsWon = 1;
      this.p2.state = 'down'; this.p2.stateTime = 30;
      this.p1.state = 'win'; this.p1.stateTime = 20;
      this.showBanner('K.O.!', 'KAITO takes the round', '#ff5a3c');
      this.bannerTime = 10;
      this.combat.burst(760, 500, '#ff7a2f', 24, 6);
    }
    this.frozen = true;
    this.render.time = 42;
  }
}
