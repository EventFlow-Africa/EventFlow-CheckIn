/** Sound and vibration for the door scanner. Each outcome has its own signal so staff don't need to look. */
export type Cue = "ok" | "already" | "wrong" | "offline";

type AudioCtor = typeof AudioContext;
let ctx: AudioContext | null = null;

/** Browsers only allow sound after a tap: call this from the "Start scanning" button. */
export function unlockAudio() {
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
    if (!Ctor) return;
    ctx ??= new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    /* no sound available */
  }
}

function beep(freq: number, start: number, length: number, type: OscillatorType = "sine", gain = 0.25) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const t0 = ctx.currentTime + start;
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + length + 0.02);
}

const SOUND: Record<Cue, () => void> = {
  ok: () => { beep(660, 0, 0.12); beep(990, 0.12, 0.22); }, // bright rising "ding-ding"
  already: () => { beep(440, 0, 0.1, "triangle"); beep(440, 0.17, 0.1, "triangle"); }, // two even beeps
  wrong: () => { beep(160, 0, 0.45, "sawtooth", 0.2); }, // low buzz
  offline: () => { beep(520, 0, 0.14, "square", 0.12); beep(390, 0.16, 0.14, "square", 0.12); beep(260, 0.32, 0.22, "square", 0.12); }, // falling
};

// Vibration is for the wrong scan (and a short pattern when offline). Not supported on iPhones: the buzz sound covers that.
const VIBRATE: Partial<Record<Cue, number[]>> = { wrong: [250, 100, 250], offline: [80, 60, 80, 60, 80] };

export function signal(cue: Cue, opts: { sound: boolean; vibrate: boolean }) {
  try {
    if (opts.sound) SOUND[cue]();
    const v = VIBRATE[cue];
    if (opts.vibrate && v && "vibrate" in navigator) navigator.vibrate(v);
  } catch {
    /* ignore */
  }
}