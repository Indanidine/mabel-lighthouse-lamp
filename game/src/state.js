// The game's rules and state, with no drawing and no browser in it: Mabel's
// position, the three hotspots and their solved flags, the inventory, the
// dialogue line, the clock and the win. step() advances one fixed step and
// returns what happened as bit flags, so the caller can react without the
// state knowing about screens or sound.

import { DIALOGUE, FIELD, HOTSPOTS, ITEMS, STEP, WALK_SPEED, WIN_HOLD } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_WIN = 2;

export const EVENT_SOLVED = 1;
export const EVENT_WON = 2;
export const EVENT_DENIED = 4;
export const EVENT_WALKED = 8;

/** Where Mabel stands at the start of a game, and where she walks to. */
const START_X = 640;

export function createGame() {
  const hotspots = HOTSPOTS.map((h) => ({
    id: h.id,
    solved: false,
    // A gentle pulse phase so the ring breathes even when idle.
    pulse: Math.random() * Math.PI * 2,
  }));
  const inventory = [ITEMS.key, ITEMS.oil];
  const state = {
    screen: SCREEN_TITLE,
    mabelX: START_X,
    mabelTarget: START_X,
    mabelFacing: -1,
    walking: false,
    /** Hotspot id Mabel is walking toward, or null. */
    pending: null,
    selectedItem: 0,
    hovered: -1,
    focused: 0,
    dialogue: DIALOGUE.intro,
    dialogueName: 'Mabel',
    solvedCount: 0,
    clicks: 0,
    elapsed: 0,
    winTimer: 0,
    lampLit: false,
    lanternLit: false,
    chestOpen: false,
    best: 0,
  };

  function reset() {
    for (const h of hotspots) h.solved = false;
    inventory.length = 0;
    inventory.push(ITEMS.key, ITEMS.oil);
    state.screen = SCREEN_PLAY;
    state.mabelX = START_X;
    state.mabelTarget = START_X;
    state.mabelFacing = -1;
    state.walking = false;
    state.pending = null;
    state.selectedItem = 0;
    state.hovered = -1;
    state.focused = 0;
    state.dialogue = DIALOGUE.intro;
    state.dialogueName = 'Mabel';
    state.solvedCount = 0;
    state.clicks = 0;
    state.elapsed = 0;
    state.winTimer = 0;
    state.lampLit = false;
    state.lanternLit = false;
    state.chestOpen = false;
  }

  function hotspotById(id) {
    return hotspots.find((h) => h.id === id);
  }

  function hasItem(id) {
    return inventory.some((item) => item.id === id);
  }

  function hotspotDef(id) {
    return HOTSPOTS.find((h) => h.id === id);
  }

  /** Mabel walks to a hotspot, then the pending action runs on arrival. */
  function goTo(id) {
    const def = hotspotDef(id);
    state.pending = id;
    state.mabelTarget = def.standX;
    state.mabelFacing = def.standX < state.mabelX ? -1 : 1;
    state.walking = true;
  }

  /** Try to use the hotspot now that Mabel stands beside it. */
  function useHotspot(id) {
    const def = hotspotDef(id);
    const spot = hotspotById(id);
    state.clicks += 1;
    if (spot.solved) {
      state.dialogue = def.done;
      state.dialogueName = 'Mabel';
      return 0;
    }
    // The great lamp needs the lantern lit first: its gauge is unreadable dark.
    if (id === 'lamp' && !state.lanternLit) {
      state.dialogue =
        'Too dark up there to see the lamp at all. I should light the wall lantern first.';
      state.dialogueName = 'Mabel';
      return EVENT_DENIED;
    }
    if (!hasItem(def.needs)) {
      state.dialogue = def.hint;
      state.dialogueName = 'Mabel';
      return EVENT_DENIED;
    }
    spot.solved = true;
    state.solvedCount += 1;
    state.dialogue = def.success;
    state.dialogueName = 'Mabel';
    if (id === 'chest') {
      state.chestOpen = true;
      inventory.push(ITEMS.flint);
    }
    if (id === 'lantern') state.lanternLit = true;
    if (id === 'lamp') {
      state.lampLit = true;
      state.winTimer = WIN_HOLD;
      return EVENT_SOLVED | EVENT_WON;
    }
    return EVENT_SOLVED;
  }

  /** A click on the scene: a hotspot, an inventory slot, or empty floor. */
  function clickAt(x, y) {
    if (state.screen !== SCREEN_PLAY) return 0;
    // Inventory strip is drawn along the bottom-right; clicks there select items.
    // Slots sit at x = 922 + i*76, y = 556..602 (see render.js drawInventory).
    if (y >= 556 && y <= 620 && x >= 922 && x < 922 + 3 * 76) {
      const slot = Math.floor((x - 922) / 76);
      if (slot >= 0 && slot < inventory.length) {
        state.selectedItem = slot;
        const item = inventory[slot];
        state.dialogue = `${item.name} — ${item.blurb}`;
        state.dialogueName = 'Mabel';
      }
      return 0;
    }
    for (let i = 0; i < HOTSPOTS.length; i += 1) {
      const h = HOTSPOTS[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        state.focused = i;
        goTo(h.id);
        return 0;
      }
    }
    // Empty floor: walk there, no puzzle.
    state.pending = null;
    state.mabelTarget = Math.max(90, Math.min(FIELD.width - 90, x));
    state.mabelFacing = state.mabelTarget < state.mabelX ? -1 : 1;
    state.walking = true;
    return 0;
  }

  /** Keyboard: cycle hotspots with Tab/arrows, Enter uses the focused one. */
  function cycleHotspot(direction) {
    state.focused = (state.focused + direction + HOTSPOTS.length) % HOTSPOTS.length;
    state.hovered = state.focused;
  }

  function useFocused() {
    if (state.screen !== SCREEN_PLAY) return 0;
    goTo(HOTSPOTS[state.focused].id);
    return 0;
  }

  function selectItem(index) {
    if (index >= 0 && index < inventory.length) {
      state.selectedItem = index;
      const item = inventory[index];
      state.dialogue = `${item.name} — ${item.blurb}`;
      state.dialogueName = 'Mabel';
    }
  }

  function step(dt) {
    if (state.screen !== SCREEN_PLAY) return 0;
    state.elapsed += dt;
    for (const h of hotspots) h.pulse += dt * 2.4;
    let events = 0;
    if (state.walking) {
      const diff = state.mabelTarget - state.mabelX;
      const stride = WALK_SPEED * dt;
      if (Math.abs(diff) <= stride) {
        state.mabelX = state.mabelTarget;
        state.walking = false;
        events |= EVENT_WALKED;
        if (state.pending !== null) {
          const id = state.pending;
          state.pending = null;
          events |= useHotspot(id);
        }
      } else {
        state.mabelX += Math.sign(diff) * stride;
      }
    }
    if (state.lampLit && state.winTimer > 0) {
      state.winTimer -= dt;
      if (state.winTimer <= 0) {
        state.screen = SCREEN_WIN;
        if (state.elapsed < state.best || state.best === 0) state.best = state.elapsed;
      }
    }
    return events;
  }

  return {
    state,
    hotspots,
    inventory,
    reset,
    clickAt,
    cycleHotspot,
    useFocused,
    selectItem,
    hasItem,
    hotspotById,
    step,
    STEP,
  };
}

/** Format seconds as M:SS for the win screen and the HUD clock. */
export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${rest < 10 ? '0' : ''}${rest}`;
}
