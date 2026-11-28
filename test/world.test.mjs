// Headless tests for Gobble Dash's world logic (Node 22, no DOM).
// Run: node --test test/world.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { STEP, VIEW, GROUND_Y, ESCAPE_METRES } from '../game/src/config.js';
import { createRandom } from '../game/src/random.js';
import {
  createWorld,
  EVENT_HIT,
  EVENT_OVER,
  EVENT_WIN,
  KIND_KNIFE,
  KIND_FENCE,
} from '../game/src/world.js';
import { autopilot, stageShot } from '../game/src/shots.js';

const NO_INPUT = { jump: false, slide: false };

function runSteps(world, n, inputFn = () => NO_INPUT) {
  let events = 0;
  for (let i = 0; i < n; i += 1) events |= world.step(STEP, inputFn(world.state, i), false);
  return events;
}

function assertFiniteState(state) {
  for (const v of [state.time, state.distance, state.score, state.speed, state.turkey.x, state.turkey.y, state.turkey.vy, state.farmer.gap]) {
    assert.ok(Number.isFinite(v), `non-finite value in state: ${v}`);
  }
  assert.ok(state.turkey.y <= GROUND_Y - 62 + 1, 'turkey below ground');
  assert.ok(state.turkey.x >= 0 && state.turkey.x < VIEW.width, 'turkey out of view');
  assert.ok(state.farmer.gap >= 0, 'farmer gap negative');
  assert.ok(state.lives >= 0 && state.lives <= 3, 'lives out of range');
  assert.ok(state.score >= 0, 'score went negative');
}

describe('world simulation', () => {
  it('runs 10 minutes of autopilot without NaN, out-of-bounds or negative score', () => {
    const world = createWorld(createRandom(7));
    let prevScore = 0;
    for (let i = 0; i < 60 * 60 * 10; i += 1) {
      const events = world.step(STEP, autopilot(world.state), false);
      assertFiniteState(world.state);
      assert.ok(world.state.score >= prevScore, 'score decreased on its own');
      prevScore = world.state.score;
      if (events & (EVENT_OVER | EVENT_WIN)) break;
    }
  });

  it('the autopilot escapes (wins) on several seeds', () => {
    for (const seed of [1, 7, 42, 123, 2026]) {
      const world = createWorld(createRandom(seed));
      let won = false;
      for (let i = 0; i < 60 * 60 * 6; i += 1) {
        const events = world.step(STEP, autopilot(world.state), false);
        if (events & EVENT_WIN) { won = true; break; }
        if (events & EVENT_OVER) break;
      }
      assert.ok(won, `autopilot did not escape on seed ${seed} (distance ${world.state.distance.toFixed(0)} m, lives ${world.state.lives})`);
    }
  });

  it('doing nothing gets the turkey caught', () => {
    const world = createWorld(createRandom(7));
    const events = runSteps(world, 60 * 120);
    assert.ok(events & EVENT_OVER, 'idle turkey was never caught');
    assert.ok(world.state.over && world.state.caught, 'idle run did not end caught');
  });

  it('a knife hit costs a life and lets the farmer gain', () => {
    const world = createWorld(createRandom(7));
    const { state } = world;
    state.obstacles.push({ kind: KIND_KNIFE, x: state.turkey.x + 10, y: GROUND_Y - 58, w: 52, h: 14, active: true, passed: false, speed: 120 });
    const gapBefore = state.farmer.gap;
    const events = world.step(STEP, NO_INPUT, false);
    assert.ok(events & EVENT_HIT, 'knife overlap did not hit');
    assert.equal(state.lives, 2, 'life not lost');
    assert.ok(state.farmer.gap < gapBefore, 'farmer did not gain on hit');
  });

  it('sliding under a knife avoids the hit', () => {
    const world = createWorld(createRandom(7));
    const { state } = world;
    state.obstacles.push({ kind: KIND_KNIFE, x: state.turkey.x + 10, y: GROUND_Y - 58, w: 52, h: 14, active: true, passed: false, speed: 0 });
    const events = world.step(STEP, { jump: false, slide: true }, false);
    assert.ok(!(events & EVENT_HIT), 'sliding turkey was hit by a knife');
    assert.equal(state.lives, 3);
  });

  it('jumping over a fence avoids the hit', () => {
    const world = createWorld(createRandom(7));
    const { state } = world;
    state.obstacles.push({ kind: KIND_FENCE, x: state.turkey.x + 90, y: GROUND_Y - 52, w: 26, h: 52, active: true, passed: false, speed: 0 });
    let hit = false;
    for (let i = 0; i < 90; i += 1) {
      const events = world.step(STEP, i === 0 ? { jump: true, slide: false } : NO_INPUT, false);
      if (events & EVENT_HIT) hit = true;
    }
    assert.ok(!hit, 'jumping turkey was hit by a fence');
  });

  it('score never decreases and distance only grows while running', () => {
    const world = createWorld(createRandom(99));
    let prevScore = 0;
    let prevDist = 0;
    for (let i = 0; i < 60 * 30; i += 1) {
      world.step(STEP, autopilot(world.state), false);
      assert.ok(world.state.score >= prevScore);
      assert.ok(world.state.distance >= prevDist);
      prevScore = world.state.score;
      prevDist = world.state.distance;
    }
  });

  it('restart fully resets the state', () => {
    const world = createWorld(createRandom(7));
    runSteps(world, 60 * 20, () => autopilot(world.state));
    assert.ok(world.state.distance > 50, 'run did not advance before reset');
    world.reset();
    assert.equal(world.state.distance, 0);
    assert.equal(world.state.score, 0);
    assert.equal(world.state.lives, 3);
    assert.equal(world.state.obstacles.length, 0);
    assert.equal(world.state.pickups.length, 0);
    assert.equal(world.state.over, false);
    assert.equal(world.state.won, false);
  });

  it('same seed reproduces the same run exactly', () => {
    const run = (seed) => {
      const world = createWorld(createRandom(seed));
      for (let i = 0; i < 60 * 20; i += 1) world.step(STEP, autopilot(world.state), false);
      return { d: world.state.distance, s: world.state.score, l: world.state.lives };
    };
    assert.deepEqual(run(7), run(7));
  });

  it('attract mode never ends the game', () => {
    const world = createWorld(createRandom(7));
    for (let i = 0; i < 60 * 120; i += 1) {
      const events = world.step(STEP, NO_INPUT, true);
      assert.ok(!(events & (EVENT_OVER | EVENT_WIN)), 'attract mode ended the game');
    }
    assert.equal(world.state.over, false);
  });

  it('escape triggers exactly at 1000 m', () => {
    const world = createWorld(createRandom(7));
    world.state.distance = ESCAPE_METRES - 0.01;
    const events = world.step(STEP, NO_INPUT, false);
    assert.ok(events & EVENT_WIN, 'crossing 1000 m did not win');
    assert.ok(world.state.won);
  });
});

describe('screenshot staging', () => {
  it('every shot stages a real screen', () => {
    for (const name of ['start', 'play', 'kitchen', 'end']) {
      const world = createWorld(createRandom(7));
      const scene = stageShot(name, world);
      assert.ok(['title', 'play', 'over', 'win'].includes(scene.screen), `shot ${name} gave screen ${scene.screen}`);
      assertFiniteState(world.state);
    }
  });

  it('the end shot escapes on the default seed', () => {
    const world = createWorld(createRandom(7));
    const scene = stageShot('end', world);
    assert.equal(scene.screen, 'win', `end shot gave ${scene.screen} at ${world.state.distance.toFixed(0)} m`);
  });

  it('the kitchen shot reaches the kitchen stage', () => {
    const world = createWorld(createRandom(7));
    stageShot('kitchen', world);
    assert.ok(world.state.stage >= 2, `kitchen shot only reached stage ${world.state.stage}`);
  });
});
