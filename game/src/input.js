// Keyboard and pointer input. One-shot presses (start, use, restart, cycle)
// are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice. Pointer positions are mapped
// from the page into the 1280x720 logical field.

import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_CYCLE_NEXT = 4;
export const ACTION_CYCLE_PREV = 8;
export const ACTION_USE = 16;

const CONFIRM = new Set(['Space', 'Enter']);
const CYCLE_NEXT = new Set(['Tab', 'ArrowRight']);
const CYCLE_PREV = new Set(['ArrowLeft']);
const RESTART = new Set(['KeyR']);
const ITEM_KEYS = new Map([
  ['Digit1', 0],
  ['Digit2', 1],
  ['Digit3', 2],
]);

export function createInput(canvas, onPointer) {
  let actions = 0;
  let itemPick = -1;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (CYCLE_NEXT.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CYCLE_NEXT;
    } else if (CYCLE_PREV.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CYCLE_PREV;
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (ITEM_KEYS.has(event.code)) {
      itemPick = ITEM_KEYS.get(event.code);
    } else {
      return;
    }
    event.preventDefault();
  });

  canvas.addEventListener('pointerdown', (event) => {
    onPointer(toLogical(event));
  });
  canvas.addEventListener('pointermove', (event) => {
    onPointer({ ...toLogical(event), hover: true });
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The inventory slot a number key picked since the last call, or -1. */
    takeItemPick() {
      const picked = itemPick;
      itemPick = -1;
      return picked;
    },
  };
}
