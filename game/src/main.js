// Boot and the one loop: input is read every frame, the game advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// three screens: title, play and win.
//
// ?shot=start|play|puzzle|end stages that scene instead of running the loop:
// it drives the real game rules forward (real clicks on the real hotspots),
// paints the frame twice and sets window.__shotReady for a screenshot.

import { FIELD, HOTSPOTS, STEP } from './config.js';
import { createGame, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './state.js';
import { createInput, ACTION_CONFIRM, ACTION_CYCLE_NEXT, ACTION_CYCLE_PREV, ACTION_RESTART } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame();
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, scene.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (point) => {
    if (point.hover) {
      game.state.hovered = hoverIndex(point.x, point.y);
      return;
    }
    if (game.state.screen === SCREEN_TITLE) {
      game.reset();
      announce('Playing. Light the great lamp before night falls.');
      return;
    }
    if (game.state.screen === SCREEN_WIN) {
      game.reset();
      announce('Playing again. Light the great lamp before night falls.');
      return;
    }
    game.clickAt(point.x, point.y);
  });
  let time = 0;
  let last = performance.now();

  function hoverIndex(x, y) {
    for (let i = 0; i < HOTSPOTS.length; i += 1) {
      const h = HOTSPOTS[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return i;
    }
    return -1;
  }

  function handleActions() {
    const actions = input.takeActions();
    const pick = input.takeItemPick();
    if (pick >= 0) game.selectItem(pick);
    if (actions & ACTION_RESTART) {
      if (game.state.screen === SCREEN_PLAY || game.state.screen === SCREEN_WIN) {
        game.reset();
        announce('Playing. Light the great lamp before night falls.');
      }
      return;
    }
    if (actions & ACTION_CONFIRM) {
      if (game.state.screen === SCREEN_TITLE) {
        game.reset();
        announce('Playing. Light the great lamp before night falls.');
        return;
      }
      if (game.state.screen === SCREEN_WIN) {
        game.reset();
        announce('Playing again. Light the great lamp before night falls.');
        return;
      }
    }
    if (game.state.screen !== SCREEN_PLAY) return;
    if (actions & ACTION_CYCLE_NEXT) game.cycleHotspot(1);
    if (actions & ACTION_CYCLE_PREV) game.cycleHotspot(-1);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    time += dt;
    handleActions();
    if (game.state.screen === SCREEN_PLAY) {
      let remaining = dt;
      while (remaining >= STEP) {
        game.step(STEP);
        remaining -= STEP;
      }
      if (game.state.screen === SCREEN_WIN) {
        announce(`The light is lit! Finished in ${game.state.elapsed.toFixed(0)} seconds.`);
      }
    }
    renderer.draw(game, time);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  announce('Mabel and the Lighthouse Lamp. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
