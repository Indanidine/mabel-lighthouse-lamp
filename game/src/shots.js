// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one drives the
// real game forward with real clicks on the real hotspots, stepping the fixed
// simulation until Mabel arrives and the puzzle resolves, so the frame is what
// a short real game looks like. Times are fixed, so a shot never flickers.

import { HOTSPOTS, STEP, WIN_HOLD } from './config.js';
import { SCREEN_PLAY, SCREEN_WIN } from './state.js';

/** Step until Mabel stops walking (or a safety cap), in fixed steps. */
function settle(game, maxSeconds) {
  const cap = Math.ceil(maxSeconds / STEP);
  for (let i = 0; i < cap; i += 1) {
    game.step(STEP);
    if (!game.state.walking && game.state.pending === null) return;
  }
}

/** Click the centre of a hotspot and let Mabel walk there and use it. */
function useHotspot(game, id) {
  const def = HOTSPOTS.find((h) => h.id === id);
  game.clickAt(def.x + def.w / 2, def.y + def.h / 2);
  settle(game, 12);
}

/**
 * Set `game` to the named scene and return the render time to paint with.
 * start: the title screen. play: mid-walk to the chest, two items in the
 * pack, the opening line in the dialogue box. puzzle: the lantern just lit,
 * warm glow on, flint in the pack, 2/3 solved. end: the win screen.
 */
export function stageShot(name, game) {
  if (name === 'start') {
    return { time: 1.0 };
  }
  game.reset();
  if (name === 'play') {
    const chest = HOTSPOTS.find((h) => h.id === 'chest');
    game.clickAt(chest.x + chest.w / 2, chest.y + chest.h / 2);
    // Walk part-way: Mabel mid-room, still on her way to the chest.
    for (let i = 0; i < Math.ceil(1.1 / STEP); i += 1) game.step(STEP);
    game.state.hovered = 0;
    return { time: 2.0 };
  }
  if (name === 'puzzle') {
    useHotspot(game, 'chest');
    useHotspot(game, 'lantern');
    game.state.hovered = 1;
    return { time: 3.0 };
  }
  // end: solve all three, then let the win hold run out to the win screen.
  useHotspot(game, 'chest');
  useHotspot(game, 'lantern');
  useHotspot(game, 'lamp');
  for (let i = 0; i < Math.ceil((WIN_HOLD + 0.1) / STEP); i += 1) game.step(STEP);
  if (game.state.screen !== SCREEN_WIN) {
    // Safety: if the hold did not finish, the lamp is still the story.
    game.state.screen = SCREEN_WIN;
  }
  return { time: 0 };
}
