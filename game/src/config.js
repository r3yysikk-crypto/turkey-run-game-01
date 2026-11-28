// Gobble Dash — shared constants for the turkey escape game.
// One logical playfield (960x540) scaled to the canvas; the turkey runs right,
// the farmer chases from the left, and freedom is 1000 metres away.
export const STEP = 1 / 60;
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 470;
export const GRAVITY = 2400;
export const JUMP_VELOCITY = 1050;
export const SLIDE_SECONDS = 0.55;
export const TURKEY_X = 180;
export const TURKEY_W = 64;
export const TURKEY_H = 62;
export const TURKEY_SLIDE_H = 34;
export const FARMER_CATCH_GAP = 26;
export const ESCAPE_METRES = 1000;
export const METRES_PER_PIXEL = 1 / 9;
export const START_LIVES = 3;
export const BEST_KEY = 'gobble-dash-best';

/** Stages of the escape: farmyard, barn, kitchen, then the forest gate. */
export const STAGES = [
  { name: 'Farmyard', from: 0, sky: ['#ffd9a0', '#ff9e5e'], hill: '#7fae5a', ground: '#b07a3e' },
  { name: 'Barn', from: 300, sky: ['#f7b267', '#e07a4f'], hill: '#6b8f4e', ground: '#9a6a35' },
  { name: 'Kitchen', from: 600, sky: ['#e8c39e', '#c98a5e'], hill: '#5d7a44', ground: '#8a5a2e' },
  { name: 'Forest Gate', from: 900, sky: ['#ffe6b0', '#ffb36b'], hill: '#4e7d3a', ground: '#7d5a2c' },
];

/** Base run speed (px/s) per stage; the farmer keeps pace a little behind it. */
export const STAGE_SPEED = [250, 290, 330, 365];
/** How far (px) the farmer gains on every stumble, and how far he falls back per clean second. */
export const FARMER_GAIN_ON_HIT = 46;
export const FARMER_RECOVER_PER_SEC = 14;

export function stageAt(metres) {
  let stage = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (metres >= STAGES[i].from) stage = i;
  return stage;
}
