// Gobble Dash — the world: pure game logic, no DOM, no canvas.
// update(dt) advances the simulation; render reads state only. That split
// keeps the game testable headlessly in Node (see test/world.test.mjs).
//
// The turkey auto-runs right through the farmyard, the barn and the kitchen
// toward the forest gate, 1000 m away. The farmer chases from the left: every
// stumble lets him gain, clean running lets the turkey pull away. Jump the
// fences, hay bales and ovens; slide under the carving knives the farmer
// throws; grab corn and pumpkins for points. Lose 3 lives — or let the
// farmer close the gap — and you are caught. Reach 1000 m and you escape.
import {
  ESCAPE_METRES,
  FARMER_CATCH_GAP,
  FARMER_GAIN_ON_HIT,
  FARMER_RECOVER_PER_SEC,
  GRAVITY,
  GROUND_Y,
  JUMP_VELOCITY,
  METRES_PER_PIXEL,
  SLIDE_SECONDS,
  STAGES,
  STAGE_SPEED,
  START_LIVES,
  TURKEY_H,
  TURKEY_SLIDE_H,
  TURKEY_W,
  TURKEY_X,
  VIEW,
  stageAt,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;
export const EVENT_WIN = 8;
export const EVENT_STAGE = 16;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_CORN = 'corn';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_FEATHER = 'feather';

/** A knife flies at head height: sliding (or being airborne above it) clears it. */
const KNIFE_Y = GROUND_Y - 58;
const KNIFE_H = 14;
/** Corn bobs at two heights: low (grabbed running) and high (grabbed jumping). */
const CORN_LOW_Y = GROUND_Y - 34;
const CORN_HIGH_Y = GROUND_Y - 150;

/** Fresh state for a run. */
export function freshState() {
  return {
    time: 0,
    distance: 0,
    score: 0,
    lives: START_LIVES,
    stage: 0,
    speed: STAGE_SPEED[0],
    turkey: { x: TURKEY_X, y: GROUND_Y - TURKEY_H, vy: 0, onGround: true, sliding: false, slideT: 0, invulnT: 0, stumbleT: 0 },
    farmer: { x: -70, gap: 150 },
    obstacles: [],
    pickups: [],
    particles: [],
    spawnT: 0.9,
    pickupT: 1.6,
    over: false,
    won: false,
    caught: false,
    bestCombo: 0,
    combo: 0,
  };
}

function obstacleSize(kind) {
  if (kind === KIND_FENCE) return { w: 26, h: 52 };
  if (kind === KIND_HAY) return { w: 58, h: 44 };
  if (kind === KIND_OVEN) return { w: 66, h: 78 };
  return { w: 52, h: KNIFE_H }; // knife
}

function spawnObstacle(state, random) {
  const stage = state.stage;
  const table = stage === 0
    ? [KIND_FENCE, KIND_FENCE, KIND_HAY, KIND_CORN]
    : stage === 1
      ? [KIND_FENCE, KIND_HAY, KIND_HAY, KIND_KNIFE, KIND_CORN]
      : stage === 2
        ? [KIND_OVEN, KIND_KNIFE, KIND_FENCE, KIND_KNIFE, KIND_OVEN, KIND_CORN]
        : [KIND_KNIFE, KIND_FENCE, KIND_OVEN, KIND_HAY, KIND_KNIFE];
  const kind = random.pick(table);
  if (kind === KIND_CORN) {
    spawnPickupRow(state, random);
    return;
  }
  const { w, h } = obstacleSize(kind);
  const y = kind === KIND_KNIFE ? KNIFE_Y : GROUND_Y - h;
  state.obstacles.push({ kind, x: VIEW.width + 40, y, w, h, active: true, passed: false, speed: kind === KIND_KNIFE ? 120 : 0 });
}

function spawnPickupRow(state, random) {
  const high = random.next() < 0.45;
  const n = 3 + Math.floor(random.next() * 3);
  for (let i = 0; i < n; i += 1) {
    state.pickups.push({
      kind: random.next() < 0.12 ? KIND_PUMPKIN : KIND_CORN,
      x: VIEW.width + 40 + i * 46,
      y: high ? CORN_HIGH_Y : CORN_LOW_Y,
      w: 30, h: 30, active: true, bob: random.next() * Math.PI * 2,
    });
  }
  if (random.next() < 0.18) {
    state.pickups.push({ kind: KIND_FEATHER, x: VIEW.width + 220, y: CORN_HIGH_Y - 40, w: 30, h: 30, active: true, bob: 0 });
  }
}

function turkeyBox(state) {
  const t = state.turkey;
  const h = t.sliding ? TURKEY_SLIDE_H : TURKEY_H;
  return { x: t.x + 8, y: t.y + (TURKEY_H - h), w: TURKEY_W - 16, h };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function burst(state, x, y, colour, n) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({
      x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 220 - 40,
      life: 0.5 + Math.random() * 0.4, max: 0.9, colour, size: 3 + Math.random() * 4,
    });
  }
}

export function createWorld(random) {
  const state = freshState();
  let rng = random;

  function reset(nextRandom) {
    if (nextRandom) rng = nextRandom;
    const kept = state;
    Object.assign(kept, freshState());
  }

  /**
   * One fixed step. `input` is { jump: boolean (edge-pressed this step),
   * slide: boolean (held) }. Returns an event bitmask. `attract` runs the
   * world behind the title screen: the turkey runs, nothing can hurt it.
   */
  function step(dt, input, attract) {
    if (state.over || state.won) return EVENT_NONE;
    let events = EVENT_NONE;
    state.time += dt;
    const t = state.turkey;

    // Speed and stage follow distance.
    const stage = stageAt(state.distance);
    if (stage !== state.stage) {
      state.stage = stage;
      events |= EVENT_STAGE;
    }
    state.speed = STAGE_SPEED[state.stage];

    // The turkey: jump, slide, gravity, ground.
    if (!attract && input.jump && t.onGround && t.slideT <= 0) {
      t.vy = -JUMP_VELOCITY;
      t.onGround = false;
    }
    if (!attract && input.slide && t.onGround) {
      t.sliding = true;
      t.slideT = SLIDE_SECONDS;
    }
    if (t.slideT > 0) {
      t.slideT -= dt;
      if (t.slideT <= 0) t.sliding = false;
    }
    if (!t.onGround) {
      t.vy += GRAVITY * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y - TURKEY_H) {
        t.y = GROUND_Y - TURKEY_H;
        t.vy = 0;
        t.onGround = true;
      }
    }
    if (t.invulnT > 0) t.invulnT -= dt;
    if (t.stumbleT > 0) t.stumbleT -= dt;

    // Distance and score tick with the run; stumbling costs speed.
    const stumbleFactor = t.stumbleT > 0 ? 0.45 : 1;
    const runSpeed = state.speed * stumbleFactor;
    state.distance += runSpeed * METRES_PER_PIXEL * dt;
    state.score += runSpeed * dt * 0.12;

    // The farmer: gains on every hit, falls back on clean running.
    const f = state.farmer;
    if (t.stumbleT <= 0) f.gap = Math.min(220, f.gap + FARMER_RECOVER_PER_SEC * dt);
    f.x = t.x - f.gap - 46;

    // Spawning: obstacles and pickups, with a fair gap that shrinks as the
    // run gets faster. Nothing spawns during the title attract mode except
    // the odd fence, so the backdrop stays lively but harmless.
    state.spawnT -= dt;
    if (state.spawnT <= 0) {
      if (!attract || rng.next() < 0.3) spawnObstacle(state, rng);
      const gap = Math.max(0.85, 1.7 - state.stage * 0.22 - state.distance / 4000);
      state.spawnT = gap + rng.range(0, 0.7);
    }
    state.pickupT -= dt;
    if (state.pickupT <= 0 && !attract) {
      spawnPickupRow(state, rng);
      state.pickupT = rng.range(2.2, 4.2);
    }

    // Move everything left at run speed (knives fly faster).
    for (const o of state.obstacles) {
      if (!o.active) continue;
      o.x -= (runSpeed + o.speed) * dt;
      if (o.x + o.w < -60) o.active = false;
    }
    for (const p of state.pickups) {
      if (!p.active) continue;
      p.x -= runSpeed * dt;
      p.bob += dt * 4;
      if (p.x + p.w < -60) p.active = false;
    }
    for (const p of state.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    state.obstacles = state.obstacles.filter((o) => o.active);
    state.pickups = state.pickups.filter((p) => p.active);

    if (attract) return events;

    // Pickups.
    const box = turkeyBox(state);
    for (const p of state.pickups) {
      if (!p.active) continue;
      const bobY = p.y + Math.sin(p.bob) * 4;
      if (overlaps(box, { x: p.x, y: bobY, w: p.w, h: p.h })) {
        p.active = false;
        state.combo += 1;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
        const bonus = p.kind === KIND_PUMPKIN ? 100 : p.kind === KIND_FEATHER ? 150 : 50;
        state.score += bonus + Math.min(state.combo, 8) * 5;
        burst(state, p.x + 15, bobY + 15, p.kind === KIND_PUMPKIN ? '#ff8c1a' : '#ffd94d', 8);
        events |= EVENT_PICKUP;
        if (p.kind === KIND_FEATHER) f.gap = Math.min(220, f.gap + 70);
      }
    }

    // Obstacles: a hit costs a life and lets the farmer gain.
    for (const o of state.obstacles) {
      if (!o.active) continue;
      if (!o.passed && o.x + o.w < t.x) {
        o.passed = true;
        state.score += 25;
      }
      if (t.invulnT > 0) continue;
      if (overlaps(box, o)) {
        o.active = false;
        state.lives -= 1;
        state.combo = 0;
        t.invulnT = 1.2;
        t.stumbleT = 0.7;
        f.gap = Math.max(8, f.gap - FARMER_GAIN_ON_HIT);
        burst(state, t.x + 30, t.y + 20, '#ffffff', 14);
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.over = true;
          state.caught = true;
          events |= EVENT_OVER;
          return events;
        }
      }
    }

    // Caught: the farmer closed the gap.
    if (f.gap <= FARMER_CATCH_GAP) {
      state.over = true;
      state.caught = true;
      events |= EVENT_OVER;
      return events;
    }

    // Escaped: the forest gate at 1000 m.
    if (state.distance >= ESCAPE_METRES) {
      state.won = true;
      events |= EVENT_WIN;
    }
    return events;
  }

  return { state, step, reset };
}
