// Mabel and the Lighthouse Lamp — tuning, palette, geometry and dialogue.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, floorY: 560 };

/** Fixed step for the walk tween and the lamp flicker, in seconds. */
export const STEP = 1 / 60;

/** Mabel's walk speed across the floor, logical pixels per second. */
export const WALK_SPEED = 260;

/** How long the victory glow holds before the end screen, in seconds. */
export const WIN_HOLD = 1.6;

export const PALETTE = {
  // Dusk room: warm wood, cold blue window light, gold lamp light.
  wallTop: '#4a3423',
  wallBottom: '#33241a',
  floor: '#5a3d26',
  floorDark: '#412c1c',
  windowSky: '#2e4a6b',
  windowSkyLow: '#c97e46',
  windowGlow: '#ffd9a0',
  wood: '#6b4a2f',
  woodDark: '#4c3018',
  brass: '#d9a441',
  brassDark: '#9c7326',
  iron: '#3a3f47',
  cloth: '#7a2e2e',
  clothDark: '#571f1f',
  skin: '#f2c9a0',
  hair: '#3b2a1a',
  cloak: '#2f4d6d',
  cloakDark: '#1f3550',
  text: '#f5ead6',
  muted: '#c9b18c',
  gold: '#ffcf5e',
  dialogueBg: 'rgba(24, 16, 10, 0.92)',
  panelBg: 'rgba(30, 20, 12, 0.88)',
  hotspotRing: '#ffd76a',
  danger: '#e5534b',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

/** The three hotspots, in the order Tab cycles them. */
export const HOTSPOTS = [
  {
    id: 'chest',
    label: 'Locked Sea Chest',
    // Chest on the left side of the room.
    x: 150, y: 470, w: 190, h: 110,
    standX: 330, standY: 520,
    needs: 'key',
    gives: 'flint',
    hint: 'Locked tight. The brass key on my belt should fit this old lock.',
    success:
      'The key turns with a rusty click! Inside, wrapped in oilcloth — a flint striker. Just what I need.',
    done: 'The chest stands open, empty now but for a smell of salt and old rope.',
  },
  {
    id: 'lantern',
    label: 'Wall Lantern',
    // Lantern hanging on the back wall, centre-right.
    x: 640, y: 250, w: 120, h: 150,
    standX: 700, standY: 520,
    needs: 'flint',
    gives: null,
    hint: 'The lantern is dark and cold. I need something to strike a spark with.',
    success:
      'A spark catches! The lantern flares warm and gold — and in its light I can see the great lamp\'s oil gauge. It is nearly dry.',
    done: 'The lantern burns steady and warm, throwing long friendly shadows.',
  },
  {
    id: 'lamp',
    label: 'The Great Lamp',
    // The great lamp behind the tall window, right side.
    x: 1000, y: 170, w: 190, h: 260,
    standX: 1010, standY: 520,
    needs: 'oil',
    gives: null,
    hint: 'The great lamp is dry as bone. Without oil it will never light — and the ships are already out there.',
    success:
      'Oil gurgles into the reservoir… and the great lamp catches! Light pours out over the black water. The night is ours again.',
    done: 'The great lamp turns slow and bright above the sea. Ships will see us tonight.',
  },
];

/** Inventory items. The player starts with the first two; the third is found. */
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Warm from my pocket. Opens the sea chest.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Heavy with lamp oil. For the great lamp.' },
  flint: { id: 'flint', name: 'Flint Striker', blurb: 'Strikes a spark on the first try.' },
};

export const DIALOGUE = {
  intro:
    'Night is coming fast, and the great lamp is dark. Three things stand between me and the light — the chest, the lantern, and the lamp itself.',
  noItem:
    'I have nothing that fits this. Let me look around the room again.',
  wrongItem:
    'That will not work here. Each lock wants its own key, each lamp its own flame.',
  win:
    'THE LIGHT IS LIT! Out on the water, the ships turn toward home.',
  restartHint: 'Press R or click Play Again to keep the lamp burning.',
};

export const OBJECTIVE = 'Light the great lamp before night falls';
