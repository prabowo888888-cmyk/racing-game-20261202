// Keyboard and mouse: arrows or WASD to drive, Space to confirm, P to pause.
// Clicking the canvas also confirms, so the menu works with the mouse alone.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;

  function keyName(event) {
    // Lowercase everything, so 'ArrowUp' matches the 'arrowup' the driver checks.
    return event.key.toLowerCase();
  }

  function onKeyDown(event) {
    const key = keyName(event);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (key === ' ' && !keys.has(' ')) actions |= ACTION_CONFIRM;
    if ((key === 'p' || key === 'P') && !keys.has('p')) actions |= ACTION_PAUSE;
    keys.add(key);
  }

  function onKeyUp(event) {
    keys.delete(keyName(event));
  }

  function onClick() {
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onClick);

  function held(...names) {
    return names.some((n) => keys.has(n));
  }

  return {
    /** Driving input for this frame: throttle, brake, steer in [-1, 1]. */
    drive() {
      const throttle = held('arrowup', 'w') ? 1 : 0;
      const brake = held('arrowdown', 's') ? 1 : 0;
      const steer = (held('arrowleft', 'a') ? -1 : 0) + (held('arrowright', 'd') ? 1 : 0);
      return { throttle, brake, steer };
    },
    /** One-shot actions since the last read; reading clears them. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
