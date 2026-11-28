// Gobble Dash — procedural sound: every effect is synthesized with the
// Web Audio API, no audio files. The context starts on the first user
// gesture (browsers require one) and stays muted until then.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') void ctx.resume();
      return ctx;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function gobble() {
    tone(520, 0.09, 'sawtooth', 0.10, 0, 300);
    tone(620, 0.09, 'sawtooth', 0.10, 0.1, 340);
    tone(480, 0.12, 'sawtooth', 0.10, 0.2, 260);
  }

  function jump() { tone(280, 0.16, 'sine', 0.12, 0, 620); }
  function pickup(combo) {
    const base = 660 + Math.min(combo, 8) * 40;
    tone(base, 0.09, 'triangle', 0.14);
    tone(base * 1.5, 0.12, 'triangle', 0.12, 0.07);
  }
  function hit() {
    tone(160, 0.25, 'sawtooth', 0.16, 0, 60);
    tone(900, 0.12, 'square', 0.07, 0, 500);
  }
  function stageUp() {
    tone(523, 0.12, 'triangle', 0.12);
    tone(659, 0.12, 'triangle', 0.12, 0.1);
    tone(784, 0.2, 'triangle', 0.12, 0.2);
  }
  function win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.13));
  }
  function lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.08, i * 0.16));
  }

  // A light autumnal loop: soft bass notes under a sparse pentatonic walk.
  const BASS = [131, 131, 165, 196, 165, 131, 110, 147];
  const MELODY = [392, 0, 440, 523, 0, 494, 440, 392, 330, 0, 392, 440, 0, 0, 330, 0];
  function startMusic() {
    if (musicTimer !== null || muted) return;
    ensure();
    musicTimer = window.setInterval(() => {
      if (muted) return;
      const b = BASS[musicStep % BASS.length];
      const m = MELODY[musicStep % MELODY.length];
      tone(b, 0.5, 'sine', 0.05);
      if (m) tone(m, 0.35, 'triangle', 0.045);
      musicStep += 1;
    }, 300);
  }
  function stopMusic() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }
  function toggleMute() {
    muted = !muted;
    if (muted) stopMusic();
    return muted;
  }

  return { ensure, gobble, jump, pickup, hit, stageUp, win, lose, startMusic, stopMusic, toggleMute, isMuted: () => muted };
}
