// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays
// the real rules forward from a fresh world for a fixed stretch, steered by
// a simple autopilot (jump ground obstacles in time, slide under knives),
// so every frame is what a short game really looks like and the same seed
// always gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER, EVENT_WIN, KIND_KNIFE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const KITCHEN_SECONDS = 58;
const END_LIMIT_SECONDS = 400;
const SAMPLE = 1 / 30;
/**
 * Jump/slide timing, in seconds until an obstacle's left edge reaches the
 * turkey's box: jump while the arc is still high (the arc stays above a
 * fence top for ~0.75 s), slide late so the 0.55 s slide still covers the
 * knife's whole pass.
 */
const JUMP_LEAD = 0.32;
const SLIDE_LEAD = 0.18;

/** The autopilot's move for this state: jump, slide, or run. */
export function autopilot(state) {
  const t = state.turkey;
  const boxLeft = t.x + 8;
  let nearest = null;
  let nearestX = Infinity;
  for (const o of state.obstacles) {
    if (!o.active || o.x + o.w < boxLeft) continue;
    if (o.x < nearestX) {
      nearestX = o.x;
      nearest = o;
    }
  }
  if (!nearest) return { jump: false, slide: false };
  const closing = state.speed + (nearest.kind === KIND_KNIFE ? 120 : 0);
  const timeToTurkey = (nearest.x - boxLeft) / closing;
  if (nearest.kind === KIND_KNIFE) {
    // Slide when the knife is about to arrive; sliding early wastes the slide.
    return { jump: false, slide: timeToTurkey < SLIDE_LEAD && t.onGround };
  }
  // Ground obstacle: jump when it will reach the turkey mid-arc.
  return { jump: timeToTurkey < JUMP_LEAD && t.onGround && t.slideT <= 0, slide: false };
}

/** Run the world forward with the autopilot until `stop` says so. */
function runForward(world, seconds, stop) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(STEP, autopilot(world.state), false);
    if (stop && stop(events)) return events;
    if (events & (EVENT_OVER | EVENT_WIN)) return events;
  }
  return 0;
}

/**
 * Set `world` to the named scene (start, play, kitchen or end; any other
 * name is start) and return the screen to draw over it and the best score
 * to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    runForward(world, START_SECONDS, null);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    runForward(world, PLAY_SECONDS, null);
    const over = world.state.lives === 0;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'kitchen') {
    // Play until the kitchen stage (600 m), then a few seconds more so the
    // frame shows ovens, knives and the kitchen backdrop.
    runForward(world, KITCHEN_SECONDS, (events) => world.state.stage >= 2 && world.state.distance > 640);
    const over = world.state.lives === 0;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  // end: play to the finish. The autopilot is good enough to escape; if a
  // seed ever beats it, the frame still shows the real caught end screen.
  const events = runForward(world, END_LIMIT_SECONDS, null);
  if (events & EVENT_WIN || world.state.won) return { screen: SCREEN_WIN, best: world.state.score };
  return { screen: SCREEN_OVER, best: world.state.score };
}
