// Every pixel of the game: the painted cottage room, Mabel, the three hotspots,
// the dialogue box, the inventory strip, the HUD and the title/win screens.
// All drawing is canvas 2D on a fixed 1280x720 logical field, scaled to fit.

import { FIELD, FONT, FONT_DISPLAY, HOTSPOTS, OBJECTIVE, PALETTE } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, formatTime } from './state.js';

/** Seeded dabs, computed once, so the painted texture never flickers. */
function mulberry32(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20261206);
const WALL_DABS = [];
for (let i = 0; i < 260; i += 1) {
  WALL_DABS.push({
    x: rng() * FIELD.width,
    y: rng() * 560,
    r: 6 + rng() * 22,
    a: 0.03 + rng() * 0.05,
    warm: rng() > 0.5,
  });
}
const FLOOR_DABS = [];
for (let i = 0; i < 120; i += 1) {
  FLOOR_DABS.push({ x: rng() * FIELD.width, y: 560 + rng() * 160, r: 5 + rng() * 18, a: 0.04 + rng() * 0.06 });
}
const MOTES = [];
for (let i = 0; i < 26; i += 1) {
  MOTES.push({ x: 80 + rng() * 1120, y: 60 + rng() * 460, r: 1 + rng() * 2.4, s: 0.2 + rng() * 0.5, p: rng() * 6.28 });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = FIELD.width * DPR;
  canvas.height = FIELD.height * DPR;

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
  }
  window.addEventListener('resize', fit);
  fit();

  function drawRoom(state, time) {
    // --- walls: warm planks with a painted wash ---
    const wall = ctx.createLinearGradient(0, 0, 0, 560);
    wall.addColorStop(0, PALETTE.wallTop);
    wall.addColorStop(1, PALETTE.wallBottom);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, FIELD.width, 560);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = 70; y < 560; y += 70) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    for (const d of WALL_DABS) {
      ctx.fillStyle = d.warm ? `rgba(255, 190, 120, ${d.a})` : `rgba(20, 10, 40, ${d.a})`;
      ellipse(ctx, d.x, d.y, d.r, d.r * 0.55);
    }

    // --- tall window, right side: dusk sky, sea, and the great lamp's housing ---
    const sky = ctx.createLinearGradient(0, 60, 0, 330);
    sky.addColorStop(0, PALETTE.windowSky);
    sky.addColorStop(0.65, '#7d5a52');
    sky.addColorStop(1, PALETTE.windowSkyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(985, 60, 200, 270);
    // Sun sinking into the sea.
    ctx.fillStyle = PALETTE.windowGlow;
    ellipse(ctx, 1085, 285, 34, 26);
    ctx.fillStyle = 'rgba(255, 217, 160, 0.35)';
    ellipse(ctx, 1085, 285, 52, 40);
    // Sea bands.
    ctx.fillStyle = '#274b63';
    ctx.fillRect(985, 300, 200, 30);
    ctx.fillStyle = 'rgba(255, 217, 160, 0.5)';
    ctx.fillRect(1058, 300, 54, 3);
    ctx.fillRect(1042, 312, 86, 3);
    // Window frame.
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 10;
    ctx.strokeRect(985, 60, 200, 270);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(1085, 60);
    ctx.lineTo(1085, 330);
    ctx.moveTo(985, 195);
    ctx.lineTo(1185, 195);
    ctx.stroke();

    // --- floor ---
    const floor = ctx.createLinearGradient(0, 560, 0, 720);
    floor.addColorStop(0, PALETTE.floor);
    floor.addColorStop(1, PALETTE.floorDark);
    ctx.fillStyle = floor;
    ctx.fillRect(0, 560, FIELD.width, 160);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (let x = 0; x < FIELD.width; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 560);
      ctx.lineTo(x - 30, 720);
      ctx.stroke();
    }
    for (const d of FLOOR_DABS) {
      ctx.fillStyle = `rgba(0,0,0,${d.a})`;
      ellipse(ctx, d.x, d.y, d.r, d.r * 0.4);
    }

    // --- rug under the play area ---
    ctx.fillStyle = '#5d2b2b';
    roundRect(ctx, 380, 600, 520, 110, 14);
    ctx.fill();
    ctx.strokeStyle = '#c9a15e';
    ctx.lineWidth = 3;
    roundRect(ctx, 394, 612, 492, 86, 10);
    ctx.stroke();

    drawChest(state);
    drawLantern(state, time);
    drawGreatLamp(state, time);
    drawShelf();
    drawMotes(time);
    if (state.lanternLit) drawWarmGlow(700, 320, 340, 0.5);
    if (state.lampLit) drawWarmGlow(1085, 240, 520, 0.85);
  }

  function drawWarmGlow(x, y, r, strength) {
    const glow = ctx.createRadialGradient(x, y, 10, x, y, r);
    glow.addColorStop(0, `rgba(255, 205, 110, ${0.34 * strength})`);
    glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function drawMotes(time) {
    ctx.fillStyle = 'rgba(255, 220, 150, 0.55)';
    for (const m of MOTES) {
      const y = m.y + Math.sin(time * m.s + m.p) * 8;
      ellipse(ctx, m.x, y, m.r, m.r);
    }
  }

  function drawShelf() {
    // A small shelf with books and a jar, left of the window — set dressing.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(820, 300, 130, 12);
    const bookColors = ['#7a2e2e', '#2f4d6d', '#4a6b3a', '#8a6d2f'];
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = bookColors[i];
      ctx.fillRect(828 + i * 20, 262 + (i % 2) * 4, 16, 38 - (i % 2) * 4);
    }
    ctx.fillStyle = '#9db8c4';
    roundRect(ctx, 918, 272, 22, 28, 6);
    ctx.fill();
  }

  function drawChest(state) {
    // Sea chest, left side. Lid opens once the key has done its work.
    ctx.fillStyle = PALETTE.wood;
    roundRect(ctx, 150, 490, 190, 90, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(150, 528, 190, 10);
    ctx.fillRect(196, 490, 12, 90);
    ctx.fillRect(282, 490, 12, 90);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(232, 520, 26, 22);
    ellipse(ctx, 245, 531, 5, 5);
    if (state.chestOpen) {
      ctx.fillStyle = '#3a2415';
      roundRect(ctx, 168, 500, 154, 26, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 205, 110, 0.5)';
      ellipse(ctx, 245, 513, 40, 7);
      ctx.save();
      ctx.translate(150, 482);
      ctx.rotate(-0.45);
      ctx.fillStyle = PALETTE.woodDark;
      roundRect(ctx, 0, -40, 190, 40, 10);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = PALETTE.woodDark;
      roundRect(ctx, 150, 470, 190, 26, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.fillRect(232, 462, 26, 16);
    }
  }

  function drawLantern(state, time) {
    const cx = 700;
    const cy = 300;
    // Chain and hook.
    ctx.strokeStyle = PALETTE.iron;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, 236);
    ctx.lineTo(cx, 258);
    ctx.stroke();
    // Cage.
    ctx.fillStyle = PALETTE.iron;
    roundRect(ctx, cx - 34, cy - 26, 68, 92, 8);
    ctx.fill();
    if (state.lanternLit) {
      const flicker = 0.85 + Math.sin(time * 9) * 0.08 + Math.sin(time * 23) * 0.05;
      const flame = ctx.createRadialGradient(cx, cy + 12, 2, cx, cy + 12, 46 * flicker);
      flame.addColorStop(0, 'rgba(255, 240, 180, 0.95)');
      flame.addColorStop(0.5, 'rgba(255, 180, 70, 0.75)');
      flame.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = flame;
      ellipse(ctx, cx, cy + 12, 46, 52);
      ctx.fillStyle = '#fff3c4';
      ellipse(ctx, cx, cy + 16, 9, 18);
    } else {
      ctx.fillStyle = '#20242c';
      roundRect(ctx, cx - 24, cy - 16, 48, 72, 6);
      ctx.fill();
    }
    // Glass shine.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(cx - 20, cy - 20, 8, 76);
    // Roof cap and base.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(cx - 40, cy - 26);
    ctx.lineTo(cx, cy - 44);
    ctx.lineTo(cx + 40, cy - 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - 30, cy + 66, 60, 8);
  }

  function drawGreatLamp(state, time) {
    // The great lamp: a brass-and-glass beacon in front of the window.
    const cx = 1085;
    const cy = 250;
    ctx.fillStyle = PALETTE.iron;
    ctx.fillRect(cx - 8, 420, 16, 60);
    ctx.fillStyle = PALETTE.brassDark;
    roundRect(ctx, cx - 78, 396, 156, 24, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(cx - 84, 396);
    ctx.lineTo(cx, 330);
    ctx.lineTo(cx + 84, 396);
    ctx.closePath();
    ctx.fill();
    // Glass dome.
    if (state.lampLit) {
      const pulse = 0.9 + Math.sin(time * 3) * 0.1;
      const beam = ctx.createRadialGradient(cx, cy + 20, 8, cx, cy + 20, 190 * pulse);
      beam.addColorStop(0, 'rgba(255, 244, 200, 0.98)');
      beam.addColorStop(0.45, 'rgba(255, 210, 110, 0.8)');
      beam.addColorStop(1, 'rgba(255, 190, 80, 0)');
      ctx.fillStyle = beam;
      ellipse(ctx, cx, cy + 20, 190, 150);
      // Light beams out over the sea.
      ctx.fillStyle = 'rgba(255, 220, 140, 0.28)';
      ctx.beginPath();
      ctx.moveTo(cx + 60, cy + 10);
      ctx.lineTo(1280, 120);
      ctx.lineTo(1280, 330);
      ctx.lineTo(cx + 60, cy + 40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff8dc';
      ellipse(ctx, cx, cy + 20, 34, 46);
    } else {
      ctx.fillStyle = 'rgba(40, 50, 66, 0.85)';
      ellipse(ctx, cx, cy + 20, 52, 66);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(cx - 34, cy - 30, 12, 110);
    }
    // Brass ribs over the dome.
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 52, cy + 86);
    ctx.quadraticCurveTo(cx - 60, cy, cx, cy - 58);
    ctx.quadraticCurveTo(cx + 60, cy, cx + 52, cy + 86);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 58);
    ctx.lineTo(cx, cy + 86);
    ctx.stroke();
  }

  function drawMabel(state, time) {
    const x = state.mabelX;
    const feetY = 556;
    const bob = state.walking ? Math.abs(Math.sin(time * 11)) * 4 : Math.sin(time * 2) * 1.5;
    const top = feetY - 148 + bob;
    ctx.save();
    ctx.translate(x, 0);
    if (state.mabelFacing < 0) ctx.scale(-1, 1);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ellipse(ctx, 0, feetY + 4, 44, 8);
    // Cloak.
    ctx.fillStyle = PALETTE.cloak;
    ctx.beginPath();
    ctx.moveTo(-34, feetY);
    ctx.quadraticCurveTo(-40, top + 62, -18, top + 34);
    ctx.lineTo(18, top + 34);
    ctx.quadraticCurveTo(40, top + 62, 34, feetY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.cloakDark;
    ctx.beginPath();
    ctx.moveTo(-34, feetY);
    ctx.quadraticCurveTo(-40, top + 62, -18, top + 34);
    ctx.lineTo(-6, top + 34);
    ctx.lineTo(-12, feetY);
    ctx.closePath();
    ctx.fill();
    // Belt and clasp.
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-20, top + 92, 40, 7);
    ellipse(ctx, 0, top + 95, 6, 6);
    // Arm reaching forward, hand open.
    ctx.strokeStyle = PALETTE.cloakDark;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12, top + 52);
    ctx.lineTo(34, top + 74);
    ctx.stroke();
    ctx.fillStyle = PALETTE.skin;
    ellipse(ctx, 36, top + 76, 7, 7);
    // Head and hood.
    ctx.fillStyle = PALETTE.skin;
    ellipse(ctx, 4, top + 22, 17, 19);
    ctx.fillStyle = PALETTE.cloak;
    ctx.beginPath();
    ctx.arc(0, top + 16, 24, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(26, top + 34, 12, top + 40);
    ctx.lineTo(-14, top + 40);
    ctx.quadraticCurveTo(-26, top + 30, -24, top + 16);
    ctx.closePath();
    ctx.fill();
    // Face: eyes and a determined little smile.
    ctx.fillStyle = '#241a12';
    ellipse(ctx, 10, top + 20, 2.2, 3);
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(11, top + 28, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // A strand of hair.
    ctx.strokeStyle = PALETTE.hair;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, top + 30);
    ctx.quadraticCurveTo(-18, top + 52, -10, top + 62);
    ctx.stroke();
    // Boots.
    ctx.fillStyle = '#241407';
    roundRect(ctx, -16, feetY - 10, 15, 10, 3);
    ctx.fill();
    roundRect(ctx, 2, feetY - 10, 15, 10, 3);
    ctx.fill();
    ctx.restore();
  }

  function drawHotspots(state, hotspots) {
    for (let i = 0; i < HOTSPOTS.length; i += 1) {
      const def = HOTSPOTS[i];
      const spot = hotspots[i];
      const active = state.hovered === i || state.focused === i;
      const solved = spot.solved;
      const pulse = 0.55 + 0.45 * Math.sin(spot.pulse);
      ctx.save();
      ctx.strokeStyle = solved ? 'rgba(150, 220, 150, 0.9)' : PALETTE.hotspotRing;
      ctx.globalAlpha = solved ? 0.55 : 0.5 + 0.5 * pulse;
      ctx.lineWidth = active ? 5 : 3;
      ctx.setLineDash([10, 8]);
      roundRect(ctx, def.x, def.y, def.w, def.h, 16);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      // Corner sparkles on unsolved hotspots.
      if (!solved) {
        ctx.fillStyle = PALETTE.hotspotRing;
        for (const [cx, cy] of [
          [def.x + 8, def.y + 8],
          [def.x + def.w - 8, def.y + 8],
          [def.x + 8, def.y + def.h - 8],
          [def.x + def.w - 8, def.y + def.h - 8],
        ]) {
          const s = 3 + 2 * pulse;
          ctx.beginPath();
          ctx.moveTo(cx, cy - s);
          ctx.lineTo(cx + s * 0.4, cy - s * 0.4);
          ctx.lineTo(cx + s, cy);
          ctx.lineTo(cx + s * 0.4, cy + s * 0.4);
          ctx.lineTo(cx, cy + s);
          ctx.lineTo(cx - s * 0.4, cy + s * 0.4);
          ctx.lineTo(cx - s, cy);
          ctx.lineTo(cx - s * 0.4, cy - s * 0.4);
          ctx.closePath();
          ctx.fill();
        }
      }
      // Label chip above the hotspot.
      const label = solved ? `✓ ${def.label}` : def.label;
      ctx.font = `bold 19px ${FONT}`;
      const tw = ctx.measureText(label).width;
      const chipX = def.x + def.w / 2 - tw / 2 - 12;
      const chipY = def.y - 34;
      ctx.fillStyle = 'rgba(20, 12, 6, 0.85)';
      roundRect(ctx, chipX, chipY, tw + 24, 28, 14);
      ctx.fill();
      ctx.strokeStyle = solved ? '#7fc97f' : PALETTE.hotspotRing;
      ctx.lineWidth = 1.5;
      roundRect(ctx, chipX, chipY, tw + 24, 28, 14);
      ctx.stroke();
      ctx.fillStyle = solved ? '#bfe8bf' : '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, def.x + def.w / 2, chipY + 15);
      ctx.restore();
    }
  }

  function drawItemIcon(item, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    if (item.id === 'key') {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-6, -8, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(14, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8, 6);
      ctx.lineTo(14, 12);
      ctx.lineTo(9, 16);
      ctx.stroke();
    } else if (item.id === 'oil') {
      ctx.fillStyle = '#8a97a5';
      roundRect(ctx, -12, -8, 24, 26, 5);
      ctx.fill();
      ctx.fillStyle = '#6b7885';
      ctx.beginPath();
      ctx.moveTo(8, -8);
      ctx.lineTo(16, -16);
      ctx.lineTo(20, -12);
      ctx.lineTo(12, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(-14, -14, 10, 6);
      ctx.fillStyle = '#2f4d6d';
      ellipse(ctx, 0, 6, 7, 5);
    } else if (item.id === 'flint') {
      ctx.fillStyle = '#5a5f6a';
      ctx.beginPath();
      ctx.moveTo(-12, 10);
      ctx.lineTo(-4, -14);
      ctx.lineTo(10, -10);
      ctx.lineTo(12, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.moveTo(14, -14);
      ctx.lineTo(18, -6);
      ctx.lineTo(24, -8);
      ctx.lineTo(19, -1);
      ctx.lineTo(22, 6);
      ctx.lineTo(14, 2);
      ctx.lineTo(11, 9);
      ctx.lineTo(13, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHud(state) {
    // Top bar: title, objective, puzzles solved, clock.
    ctx.fillStyle = 'rgba(16, 10, 6, 0.78)';
    ctx.fillRect(0, 0, FIELD.width, 46);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 21px ${FONT_DISPLAY}`;
    ctx.fillText('MABEL & THE LIGHTHOUSE LAMP', 18, 24);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `17px ${FONT}`;
    ctx.fillText(OBJECTIVE, 430, 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = state.solvedCount === 3 ? '#9fe6a0' : PALETTE.text;
    ctx.font = `bold 19px ${FONT}`;
    ctx.fillText(`Puzzles  ${state.solvedCount}/3`, 1090, 24);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`⏱ ${formatTime(state.elapsed)}`, 1230, 24);
    ctx.textAlign = 'left';
  }

  function drawDialogue(state) {
    // Dialogue box, bottom-left, with Mabel's portrait.
    ctx.fillStyle = PALETTE.dialogueBg;
    roundRect(ctx, 24, 548, 800, 84, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    roundRect(ctx, 24, 548, 800, 84, 12);
    ctx.stroke();
    // Portrait medallion.
    ctx.fillStyle = PALETTE.cloak;
    ellipse(ctx, 60, 590, 22, 22);
    ctx.fillStyle = PALETTE.skin;
    ellipse(ctx, 60, 587, 12, 13);
    ctx.fillStyle = PALETTE.cloak;
    ctx.beginPath();
    ctx.arc(60, 585, 15, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(state.dialogueName, 92, 572);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `19px ${FONT}`;
    wrapText(state.dialogue, 92, 596, 716, 22);
  }

  function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const word of words) {
      const trial = line === '' ? word : `${line} ${word}`;
      if (ctx.measureText(trial).width > maxWidth && line !== '') {
        ctx.fillText(line, x, cy);
        line = word;
        cy += lineHeight;
      } else {
        line = trial;
      }
    }
    ctx.fillText(line, x, cy);
  }

  function drawInventory(state, inventory) {
    // Inventory strip, bottom-right: label + slots, two objects at start.
    const stripX = 848;
    ctx.fillStyle = PALETTE.panelBg;
    roundRect(ctx, stripX, 548, 408, 84, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    roundRect(ctx, stripX, 548, 408, 84, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 14px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PACK', stripX + 14, 590);
    for (let i = 0; i < 3; i += 1) {
      const sx = stripX + 74 + i * 76;
      const sy = 556;
      ctx.fillStyle = i === state.selectedItem ? 'rgba(255, 207, 94, 0.28)' : 'rgba(255,255,255,0.06)';
      roundRect(ctx, sx, sy, 64, 46, 8);
      ctx.fill();
      ctx.strokeStyle = i === state.selectedItem ? PALETTE.gold : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = i === state.selectedItem ? 3 : 1.5;
      roundRect(ctx, sx, sy, 64, 46, 8);
      ctx.stroke();
      const item = inventory[i];
      if (item) {
        drawItemIcon(item, sx + 32, sy + 23, 0);
        ctx.fillStyle = PALETTE.text;
        ctx.font = `11px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText(item.name, sx + 32, sy + 58);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.font = `13px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('—', sx + 32, sy + 25);
      }
    }
    ctx.textAlign = 'left';
    // Key hints under the strip.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `14px ${FONT}`;
    ctx.fillText('Click a hotspot to walk there · Tab cycles · 1-3 pick an item', 848, 652);
  }

  function drawTitle(state, time) {
    drawRoom(state, time);
    ctx.fillStyle = 'rgba(10, 8, 20, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 64px ${FONT_DISPLAY}`;
    ctx.fillText('MABEL', FIELD.width / 2, 210);
    ctx.fillText('& THE LIGHTHOUSE LAMP', FIELD.width / 2, 282);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `24px ${FONT}`;
    ctx.fillText('A tiny point-and-click mystery in one lamplit room', FIELD.width / 2, 340);
    ctx.font = `20px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Find the flint. Light the lantern. Light the great lamp before night falls.', FIELD.width / 2, 380);
    const blink = 0.6 + 0.4 * Math.sin(time * 3);
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `bold 28px ${FONT}`;
    ctx.fillText('▶  CLICK OR PRESS SPACE TO BEGIN', FIELD.width / 2, 470);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `17px ${FONT}`;
    ctx.fillText('Mouse to explore · Tab + Enter for keyboard play · 1-3 select items · R restarts', FIELD.width / 2, 520);
    ctx.textAlign = 'left';
  }

  function drawWin(state) {
    drawRoom(state, 0);
    ctx.fillStyle = 'rgba(20, 14, 4, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3c4';
    ctx.font = `bold 72px ${FONT_DISPLAY}`;
    ctx.fillText('THE LIGHT IS LIT!', FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `26px ${FONT}`;
    ctx.fillText('Out on the water, the ships turn toward home.', FIELD.width / 2, 310);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillText(`Time  ${formatTime(state.elapsed)}    ·    Clicks  ${state.clicks}    ·    Puzzles  3/3`, FIELD.width / 2, 400);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `22px ${FONT}`;
    ctx.fillText('Mabel did it — the lamp will burn all night.', FIELD.width / 2, 452);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText('▶  PLAY AGAIN  (R)', FIELD.width / 2, 530);
    ctx.textAlign = 'left';
  }

  function draw(game, time) {
    const { state, hotspots, inventory } = game;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (state.screen === SCREEN_TITLE) {
      drawTitle(state, time);
      return;
    }
    if (state.screen === SCREEN_WIN) {
      drawWin(state);
      return;
    }
    drawRoom(state, time);
    drawMabel(state, time);
    drawHotspots(state, hotspots);
    drawHud(state);
    drawDialogue(state);
    drawInventory(state, inventory);
  }

  return { draw, drawItemIcon };
}
