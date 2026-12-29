// input.js — keyboard and mouse input for Gobble Dash.
// Exposes a plain per-frame state object so the simulation (world.js) can run
// headless in self-tests with a scripted input object of the same shape.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.down = new Set();
    this.pressed = new Set();
    this.click = null; // {x, y} in canvas pixels, consumed by the game each frame
    this._onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
    };
    this._onKeyUp = (e) => this.down.delete(e.code);
    this._onMouseDown = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const y = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      this.click = { x, y };
      this.pressed.add('MouseClick');
    };
    this._onBlur = () => {
      this.down.clear();
    };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    this.canvas.addEventListener('mousedown', this._onMouseDown);
  }

  // The frame's input snapshot. `jumpPressed` / `actionPressed` are edge-triggered.
  state() {
    const s = {
      left: this.down.has('ArrowLeft') || this.down.has('KeyA'),
      right: this.down.has('ArrowRight') || this.down.has('KeyD'),
      up: this.down.has('ArrowUp') || this.down.has('KeyW'),
      duck: this.down.has('ArrowDown') || this.down.has('KeyS'),
      jumpPressed:
        this.pressed.has('ArrowUp') || this.pressed.has('KeyW') || this.pressed.has('Space') || this.pressed.has('MouseClick'),
      startPressed:
        this.pressed.has('Enter') || this.pressed.has('Space') || this.pressed.has('MouseClick'),
      restartPressed:
        this.pressed.has('KeyR') || this.pressed.has('Enter') || this.pressed.has('Space') || this.pressed.has('MouseClick'),
      mutePressed: this.pressed.has('KeyM'),
      click: this.click,
    };
    this.pressed.clear();
    this.click = null;
    return s;
  }

  detach() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
  }
}
