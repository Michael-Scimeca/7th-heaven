export type TransitionSoundCategory =
  | "Brush & Ink"
  | "80s Cassette & Tape"
  | "80s Synth & Rock"
  | "VHS & Arcade";

export type TransitionSoundId =
  | "dry-bristle-swipe"
  | "triple-brush-strokes"
  | "heavy-wet-paint"
  | "sumi-ink-whoosh"
  | "charcoal-scratch"
  | "spray-can-hiss"
  | "paper-tear-rip"
  | "cassette-deck-clunk"
  | "tape-rewind-zip"
  | "tape-stop-drop"
  | "vinyl-scratch-cut"
  | "reel-to-reel-whoosh"
  | "synthwave-riser"
  | "gated-reverb-snare"
  | "power-chord-slide"
  | "fm-bell-shimmer"
  | "analog-tom-fill"
  | "vhs-tracking-glitch"
  | "crt-degauss-hum"
  | "arcade-warp-zap";

export interface TransitionSoundMeta {
  id: TransitionSoundId;
  name: string;
  category: TransitionSoundCategory;
  desc: string;
}

export const TRANSITION_SOUNDS: TransitionSoundMeta[] = [
  {
    id: "dry-bristle-swipe",
    name: "Dry Bristle Swipe",
    category: "Brush & Ink",
    desc: "Crisp dry-brush sweep across textured paper with subtle bristle crackle.",
  },
  {
    id: "triple-brush-strokes",
    name: "Triple Brush Pass",
    category: "Brush & Ink",
    desc: "Three staggered alternating swishes synced to the 3-stroke brush wipe.",
  },
  {
    id: "heavy-wet-paint",
    name: "Heavy Wet Paint",
    category: "Brush & Ink",
    desc: "Thick, warm low-mid paint roll with rich viscous body.",
  },
  {
    id: "sumi-ink-whoosh",
    name: "Sumi Ink Whoosh",
    category: "Brush & Ink",
    desc: "Wide calligraphic ink stroke with airy silk-paper tail.",
  },
  {
    id: "charcoal-scratch",
    name: "Charcoal Dry Scratch",
    category: "Brush & Ink",
    desc: "Gritty high-friction charcoal drag with chalky micro-stutters.",
  },
  {
    id: "spray-can-hiss",
    name: "Aerosol Spray Tag",
    category: "Brush & Ink",
    desc: "Graffiti spray-can valve click into a tight high-pressure hiss burst.",
  },
  {
    id: "paper-tear-rip",
    name: "Zine Paper Rip",
    category: "Brush & Ink",
    desc: "Sharp torn-poster paper rip with jagged fibrous crackle.",
  },
  {
    id: "cassette-deck-clunk",
    name: "Cassette Deck Clunk",
    category: "80s Cassette & Tape",
    desc: "Mechanical plastic latch thunk, spring click, and soft tape hiss.",
  },
  {
    id: "tape-rewind-zip",
    name: "Fast-Forward Tape Zip",
    category: "80s Cassette & Tape",
    desc: "High-speed cassette rewind whir that zips up on cover and down on reveal.",
  },
  {
    id: "tape-stop-drop",
    name: "Analog Tape Stop",
    category: "80s Cassette & Tape",
    desc: "Warm 80s chord that pitches down to a halt like hitting Stop on a deck.",
  },
  {
    id: "vinyl-scratch-cut",
    name: "Vinyl DJ Scratch",
    category: "80s Cassette & Tape",
    desc: "Fast back-and-forth turntable scratch cut with dusty record crackle.",
  },
  {
    id: "reel-to-reel-whoosh",
    name: "Reel-to-Reel Flanger",
    category: "80s Cassette & Tape",
    desc: "Analog tape-flanged noise jet with metallic comb-filter sweep.",
  },
  {
    id: "synthwave-riser",
    name: "Juno Synth Sweep",
    category: "80s Synth & Rock",
    desc: "Detuned analog sawtooth chord with resonant low-pass filter sweep.",
  },
  {
    id: "gated-reverb-snare",
    name: "80s Gated Snare",
    category: "80s Synth & Rock",
    desc: "Arena-rock punchy snare hit with massive noise tail that gates shut.",
  },
  {
    id: "power-chord-slide",
    name: "Guitar Pick Slide",
    category: "80s Synth & Rock",
    desc: "Distorted 80s rock pick-scrape down wound strings into a palm mute.",
  },
  {
    id: "fm-bell-shimmer",
    name: "DX7 FM Glass Whoosh",
    category: "80s Synth & Rock",
    desc: "Crystalline 1984 FM bell sweep with bright neon shimmer.",
  },
  {
    id: "analog-tom-fill",
    name: "Simmons Synth Toms",
    category: "80s Synth & Rock",
    desc: "Three-hit 80s electronic hex-pad tom cascade.",
  },
  {
    id: "vhs-tracking-glitch",
    name: "VHS Tracking Glitch",
    category: "VHS & Arcade",
    desc: "Analog tape snow burst with 60Hz hum and tracking sync chirp.",
  },
  {
    id: "crt-degauss-hum",
    name: "CRT Monitor Degauss",
    category: "VHS & Arcade",
    desc: "Deep magnetic coil thump with decaying vintage CRT ring.",
  },
  {
    id: "arcade-warp-zap",
    name: "80s Arcade Warp",
    category: "VHS & Arcade",
    desc: "Crisp retro square-wave laser arpeggio warp.",
  },
];

export interface TransitionSoundSettings {
  enabled: boolean;
  soundId: TransitionSoundId;
  volume: number; // 0..1
}

export const DEFAULT_SOUND_SETTINGS: TransitionSoundSettings = {
  enabled: true,
  soundId: "triple-brush-strokes",
  volume: 0.65,
};

export const SOUND_STORAGE_KEY = "7h_transition_sound_v1";

export function readTransitionSoundSettings(): TransitionSoundSettings {
  if (typeof window === "undefined") return DEFAULT_SOUND_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    if (!raw) return DEFAULT_SOUND_SETTINGS;
    return { ...DEFAULT_SOUND_SETTINGS, ...(JSON.parse(raw) as Partial<TransitionSoundSettings>) };
  } catch {
    return DEFAULT_SOUND_SETTINGS;
  }
}

export function saveTransitionSoundSettings(next: TransitionSoundSettings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

let sharedCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) sharedCtx = new Ctx();
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 1.6);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  // Pink-ish weighted noise for richer analog/brush texture
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.38) * 1.4));
  }
  cachedNoiseBuffer = buf;
  return buf;
}

function makeNoise(ctx: AudioContext, start: number, dur: number): AudioBufferSourceNode {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  src.start(start, Math.random() * 0.25, dur);
  return src;
}

function triggerBrushSwish(
  ctx: AudioContext,
  dest: AudioNode,
  start: number,
  dur: number,
  fStart: number,
  fMid: number,
  fEnd: number,
  q: number,
  gainPeak: number,
) {
  const src = makeNoise(ctx, start, dur + 0.04);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.setValueAtTime(q, start);
  filter.frequency.setValueAtTime(fStart, start);
  filter.frequency.exponentialRampToValueAtTime(fMid, start + dur * 0.42);
  filter.frequency.exponentialRampToValueAtTime(fEnd, start + dur);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gainPeak, start + dur * 0.22);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

  src.connect(filter).connect(g).connect(dest);
}

export function playTransitionSound(
  soundId: TransitionSoundId,
  phase: "cover" | "reveal" = "cover",
  volume = 0.65,
) {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0.001) return;

  const t0 = ctx.currentTime + 0.005;
  const master = ctx.createGain();
  master.gain.setValueAtTime(Math.min(1, Math.max(0, volume)), t0);
  master.connect(ctx.destination);

  const rev = phase === "reveal";

  switch (soundId) {
    case "dry-bristle-swipe": {
      triggerBrushSwish(
        ctx,
        master,
        t0,
        0.38,
        rev ? 2200 : 650,
        rev ? 1200 : 2800,
        rev ? 520 : 950,
        1.8,
        0.95,
      );
      triggerBrushSwish(ctx, master, t0 + 0.03, 0.28, 3600, 5200, 2400, 3.2, 0.35);
      break;
    }

    case "triple-brush-strokes": {
      const offsets = [0, 0.14, 0.28];
      offsets.forEach((off, i) => {
        const up = (i % 2 === 0) !== rev;
        triggerBrushSwish(
          ctx,
          master,
          t0 + off,
          0.26,
          up ? 580 : 2100,
          up ? 2500 : 1400,
          up ? 950 : 600,
          1.7,
          0.75 - i * 0.06,
        );
      });
      break;
    }

    case "heavy-wet-paint": {
      triggerBrushSwish(ctx, master, t0, 0.44, rev ? 980 : 260, 1250, rev ? 240 : 420, 1.1, 1.1);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(rev ? 130 : 90, t0);
      osc.frequency.exponentialRampToValueAtTime(rev ? 68 : 118, t0 + 0.36);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.22, t0 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38);
      osc.connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.4);
      break;
    }

    case "sumi-ink-whoosh": {
      triggerBrushSwish(ctx, master, t0, 0.48, rev ? 1900 : 420, 1600, rev ? 380 : 780, 0.85, 0.85);
      triggerBrushSwish(ctx, master, t0 + 0.05, 0.38, 4200, 2800, 1500, 1.4, 0.25);
      break;
    }

    case "charcoal-scratch": {
      for (let i = 0; i < 4; i++) {
        triggerBrushSwish(
          ctx,
          master,
          t0 + i * 0.085,
          0.11,
          1800 + i * 320,
          3600,
          1400,
          4.5,
          0.7,
        );
      }
      break;
    }

    case "spray-can-hiss": {
      // Valve click
      const click = ctx.createOscillator();
      const cg = ctx.createGain();
      click.type = "triangle";
      click.frequency.setValueAtTime(1400, t0);
      click.frequency.exponentialRampToValueAtTime(220, t0 + 0.025);
      cg.gain.setValueAtTime(0.45, t0);
      cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.03);
      click.connect(cg).connect(master);
      click.start(t0);
      click.stop(t0 + 0.035);
      // Aerosol hiss
      const src = makeNoise(ctx, t0 + 0.015, 0.34);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(3400, t0 + 0.015);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0 + 0.015);
      g.gain.linearRampToValueAtTime(0.65, t0 + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);
      src.connect(hp).connect(g).connect(master);
      break;
    }

    case "paper-tear-rip": {
      for (let i = 0; i < 6; i++) {
        const st = t0 + i * 0.052;
        triggerBrushSwish(ctx, master, st, 0.075, 1600 + i * 260, 4800, 1200, 2.2, 0.85);
      }
      break;
    }

    case "cassette-deck-clunk": {
      // Mechanical latch thunk
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(rev ? 190 : 145, t0);
      osc.frequency.exponentialRampToValueAtTime(42, t0 + 0.09);
      g.gain.setValueAtTime(0.95, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.1);
      osc.connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.11);
      // Spring click
      triggerBrushSwish(ctx, master, t0 + 0.06, 0.04, 2400, 4800, 1800, 3.0, 0.85);
      // Soft tape hiss tail
      triggerBrushSwish(ctx, master, t0 + 0.09, 0.25, 3200, 2600, 1800, 0.9, 0.22);
      break;
    }

    case "tape-rewind-zip": {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(rev ? 2100 : 380, t0);
      osc.frequency.exponentialRampToValueAtTime(rev ? 360 : 2300, t0 + 0.34);
      osc2.frequency.setValueAtTime(rev ? 1050 : 190, t0);
      osc2.frequency.exponentialRampToValueAtTime(rev ? 180 : 1150, t0 + 0.34);

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1400, t0);
      bp.Q.setValueAtTime(1.4, t0);

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.32, t0 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.36);

      osc.connect(bp);
      osc2.connect(bp);
      bp.connect(g).connect(master);
      osc.start(t0);
      osc2.start(t0);
      osc.stop(t0 + 0.38);
      osc2.stop(t0 + 0.38);
      triggerBrushSwish(ctx, master, t0, 0.34, 1800, 3200, 1200, 1.5, 0.3);
      break;
    }

    case "tape-stop-drop": {
      const notes = [220, 277.18, 329.63, 440];
      notes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(rev ? freq * 0.35 : freq, t0);
        osc.frequency.exponentialRampToValueAtTime(rev ? freq : freq * 0.25, t0 + 0.42);
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(rev ? 600 : 2200, t0);
        lp.frequency.exponentialRampToValueAtTime(rev ? 2400 : 320, t0 + 0.42);
        g.gain.setValueAtTime(0.14, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.44);
        osc.connect(lp).connect(g).connect(master);
        osc.start(t0);
        osc.stop(t0 + 0.45);
      });
      break;
    }

    case "vinyl-scratch-cut": {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(320, t0);
      osc.frequency.exponentialRampToValueAtTime(1180, t0 + 0.09);
      osc.frequency.exponentialRampToValueAtTime(260, t0 + 0.18);
      osc.frequency.exponentialRampToValueAtTime(980, t0 + 0.27);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1500, t0);
      bp.Q.setValueAtTime(2.6, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.55, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.29);
      osc.connect(bp).connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.3);
      triggerBrushSwish(ctx, master, t0, 0.28, 2200, 4000, 1800, 2.2, 0.35);
      break;
    }

    case "reel-to-reel-whoosh": {
      const src = makeNoise(ctx, t0, 0.48);
      const f1 = ctx.createBiquadFilter();
      f1.type = "bandpass";
      f1.Q.setValueAtTime(6.0, t0);
      f1.frequency.setValueAtTime(rev ? 2600 : 320, t0);
      f1.frequency.exponentialRampToValueAtTime(rev ? 320 : 2800, t0 + 0.44);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.85, t0 + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
      src.connect(f1).connect(g).connect(master);
      break;
    }

    case "synthwave-riser": {
      const freqs = [146.83, 220, 293.66, 369.99];
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.Q.setValueAtTime(4.2, t0);
      lp.frequency.setValueAtTime(rev ? 4200 : 240, t0);
      lp.frequency.exponentialRampToValueAtTime(rev ? 260 : 4800, t0 + 0.42);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.32, t0 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
      lp.connect(g).connect(master);
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, t0);
        osc.detune.setValueAtTime((idx - 1.5) * 9, t0);
        osc.connect(lp);
        osc.start(t0);
        osc.stop(t0 + 0.46);
      });
      break;
    }

    case "gated-reverb-snare": {
      // Snare body punch
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210, t0);
      osc.frequency.exponentialRampToValueAtTime(95, t0 + 0.09);
      og.gain.setValueAtTime(0.85, t0);
      og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      osc.connect(og).connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.12);
      // Huge gated reverb noise burst
      const src = makeNoise(ctx, t0, 0.28);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1750, t0);
      bp.Q.setValueAtTime(0.8, t0);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.85, t0);
      ng.gain.setValueAtTime(0.72, t0 + 0.19);
      ng.gain.linearRampToValueAtTime(0.0001, t0 + 0.25);
      src.connect(bp).connect(ng).connect(master);
      break;
    }

    case "power-chord-slide": {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc.type = "sawtooth";
      osc2.type = "square";
      osc.frequency.setValueAtTime(rev ? 165 : 660, t0);
      osc.frequency.exponentialRampToValueAtTime(rev ? 520 : 110, t0 + 0.36);
      osc2.frequency.setValueAtTime(rev ? 247 : 990, t0);
      osc2.frequency.exponentialRampToValueAtTime(rev ? 780 : 165, t0 + 0.36);

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1350, t0);
      bp.Q.setValueAtTime(1.6, t0);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.35, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38);

      osc.connect(bp);
      osc2.connect(bp);
      bp.connect(g).connect(master);
      osc.start(t0);
      osc2.start(t0);
      osc.stop(t0 + 0.4);
      osc2.stop(t0 + 0.4);
      break;
    }

    case "fm-bell-shimmer": {
      const carrier = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const g = ctx.createGain();

      carrier.type = "sine";
      mod.type = "sine";
      carrier.frequency.setValueAtTime(rev ? 880 : 440, t0);
      carrier.frequency.exponentialRampToValueAtTime(rev ? 440 : 1174.66, t0 + 0.38);
      mod.frequency.setValueAtTime(rev ? 1760 : 880, t0);
      modGain.gain.setValueAtTime(620, t0);
      modGain.gain.exponentialRampToValueAtTime(40, t0 + 0.4);

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.38, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.44);

      mod.connect(modGain).connect(carrier.frequency);
      carrier.connect(g).connect(master);
      carrier.start(t0);
      mod.start(t0);
      carrier.stop(t0 + 0.46);
      mod.stop(t0 + 0.46);
      break;
    }

    case "analog-tom-fill": {
      const hits = rev ? [180, 240, 320] : [320, 240, 180];
      hits.forEach((startFreq, i) => {
        const st = t0 + i * 0.11;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(startFreq, st);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 0.36, st + 0.14);
        g.gain.setValueAtTime(0.65, st);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.16);
        osc.connect(g).connect(master);
        osc.start(st);
        osc.stop(st + 0.17);
      });
      break;
    }

    case "vhs-tracking-glitch": {
      const hum = ctx.createOscillator();
      const hg = ctx.createGain();
      hum.type = "sawtooth";
      hum.frequency.setValueAtTime(60, t0);
      hg.gain.setValueAtTime(0.24, t0);
      hg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
      hum.connect(hg).connect(master);
      hum.start(t0);
      hum.stop(t0 + 0.34);

      triggerBrushSwish(ctx, master, t0, 0.12, 4200, 6200, 1800, 1.2, 0.65);
      triggerBrushSwish(ctx, master, t0 + 0.15, 0.14, 1400, 5400, 2200, 2.0, 0.55);
      break;
    }

    case "crt-degauss-hum": {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(118, t0);
      osc.frequency.exponentialRampToValueAtTime(56, t0 + 0.45);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(520, t0);
      lp.frequency.exponentialRampToValueAtTime(140, t0 + 0.45);
      g.gain.setValueAtTime(0.75, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.48);
      osc.connect(lp).connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.5);
      break;
    }

    case "arcade-warp-zap": {
      const steps = rev ? [1108.73, 880, 659.25, 440] : [440, 659.25, 880, 1108.73];
      steps.forEach((freq, i) => {
        const st = t0 + i * 0.055;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, st);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.15, st + 0.055);
        g.gain.setValueAtTime(0.24, st);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.065);
        osc.connect(g).connect(master);
        osc.start(st);
        osc.stop(st + 0.07);
      });
      break;
    }
  }
}

export function playActiveTransitionSound(phase: "cover" | "reveal") {
  const settings = readTransitionSoundSettings();
  if (!settings.enabled) return;
  playTransitionSound(settings.soundId, phase, settings.volume);
}

