// Ambient sound, generated in the browser (no audio files): a soft, slowly breathing pad
// plus a quiet "whoosh" on every chapter change. Off by default; browsers only allow audio
// to start after the visitor clicks, so it is switched on from the SOUND button.

type Rig = { ctx: AudioContext; master: GainNode };

let rig: Rig | null = null;
let on = false;
const listeners = new Set<(on: boolean) => void>();

const VOLUME = 0.07;

function build(): Rig {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // warm low-pass so the pad stays soft
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 900;
  tone.Q.value = 0.4;
  tone.connect(master);

  // the filter slowly opens and closes: the pad "breathes"
  const lfo = ctx.createOscillator();
  const lfoDepth = ctx.createGain();
  lfo.frequency.value = 0.07;
  lfoDepth.gain.value = 380;
  lfo.connect(lfoDepth).connect(tone.frequency);
  lfo.start();

  // an open A-minor chord (A2, E3, A3, C4), each voice a pair of slightly detuned oscillators
  [110, 164.81, 220, 261.63].forEach((f, i) => {
    const voice = ctx.createGain();
    voice.gain.value = i === 0 ? 0.32 : 0.16;
    voice.connect(tone);
    for (const detune of [-6, 6]) {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.value = f;
      osc.detune.value = detune;
      osc.connect(voice);
      osc.start();
    }
  });

  return { ctx, master };
}

function emit() {
  listeners.forEach((fn) => fn(on));
}

export function isSoundOn() {
  return on;
}

export function onSoundChange(fn: (on: boolean) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Switches the ambient sound on or off with a gentle fade. Call it from a click. */
export async function toggleSound() {
  if (!rig) rig = build();
  const { ctx, master } = rig;
  on = !on;
  emit();
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  if (on) {
    await ctx.resume();
    master.gain.linearRampToValueAtTime(VOLUME, now + 1.8);
  } else {
    master.gain.linearRampToValueAtTime(0, now + 0.8);
    window.setTimeout(() => {
      if (!on) void ctx.suspend();
    }, 900);
  }
}

/** A soft rush of air for chapter changes; silent while the sound is off. */
export function whoosh() {
  if (!on || !rig) return;
  const { ctx, master } = rig;
  const length = ctx.sampleRate * 1.4;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 1.2;
  const now = ctx.currentTime;
  band.frequency.setValueAtTime(260, now);
  band.frequency.exponentialRampToValueAtTime(1600, now + 0.6);
  band.frequency.exponentialRampToValueAtTime(400, now + 1.4);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0, now);
  amp.gain.linearRampToValueAtTime(0.5, now + 0.35);
  amp.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
  noise.connect(band).connect(amp).connect(master);
  noise.start(now);
  noise.stop(now + 1.45);
}
