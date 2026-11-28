// Gobble Dash — input: keyboard, mouse and touch, one place.
// Keys are tracked by event.code (layout independent); the set clears on
// blur so a key can never get stuck. Jump is edge-triggered, slide is held.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas) {
  const held = new Set();
  let jumpQueued = false;
  let actions = 0;

  function onKeyDown(event) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    held.add(event.code);
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') jumpQueued = true;
    if (event.code === 'Space' || event.code === 'Enter') actions |= ACTION_CONFIRM;
    if (event.code === 'KeyP' || event.code === 'Escape') actions |= ACTION_PAUSE;
    if (event.code === 'KeyM') actions |= ACTION_MUTE;
  }
  function onKeyUp(event) {
    held.delete(event.code);
  }
  function onBlur() {
    held.clear();
  }
  function onPointerDown(event) {
    event.preventDefault();
    jumpQueued = true;
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);

  const jumpButton = document.getElementById('btnJump');
  const slideButton = document.getElementById('btnSlide');
  if (jumpButton) {
    jumpButton.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      jumpQueued = true;
      actions |= ACTION_CONFIRM;
    });
  }
  if (slideButton) {
    slideButton.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      held.add('TouchSlide');
    });
    slideButton.addEventListener('pointerup', () => held.delete('TouchSlide'));
    slideButton.addEventListener('pointerleave', () => held.delete('TouchSlide'));
  }

  /** Held movement for this frame: jump edge (consumed) and slide hold. */
  function takeFrame() {
    const jump = jumpQueued;
    jumpQueued = false;
    const slide = held.has('ArrowDown') || held.has('KeyS') || held.has('TouchSlide');
    return { jump, slide };
  }

  function takeActions() {
    const out = actions;
    actions = 0;
    return out;
  }

  return { takeFrame, takeActions };
}
