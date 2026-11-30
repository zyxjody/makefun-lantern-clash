// Lantern Clash — keyboard input for both players on one keyboard.
// Tracks held keys and one-frame presses (edges) so an attack fires once per
// key press, not once per frame. Also watches for the "nobody is playing
// Player 2" case, which hands Player 2 to the CPU.

export class Input {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.p2Touched = false;
    this.anyTouched = false;
    this.onFirstGesture = null;
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        this.pressed.add(e.code);
        this.anyTouched = true;
        if (this.onFirstGesture) { const f = this.onFirstGesture; this.onFirstGesture = null; f(); }
      }
      this.held.add(e.code);
      if (e.code.startsWith('Arrow') || e.code === 'Comma' || e.code === 'Slash' || e.code === 'Quote') {
        this.p2Touched = true;
      }
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => { this.held.clear(); this.pressed.clear(); });
  }

  isHeld(code) { return this.held.has(code); }
  wasPressed(code) { return this.pressed.has(code); }

  // Read one player's mapped keys this frame: movement as -1/0/+1, plus the
  // attack edges. Holding away from the opponent counts as blocking.
  readPlayer(map, facingRight) {
    const left = this.isHeld(map.left);
    const right = this.isHeld(map.right);
    let move = 0;
    if (left && !right) move = -1;
    if (right && !left) move = 1;
    const awayHeld = facingRight ? left : right;
    return {
      move,
      jump: this.wasPressed(map.jump),
      crouch: this.isHeld(map.down),
      block: awayHeld && !this.isHeld(map.down),
      light: this.wasPressed(map.light),
      heavy: this.wasPressed(map.heavy),
      special: this.wasPressed(map.special),
    };
  }

  endFrame() { this.pressed.clear(); }
}
