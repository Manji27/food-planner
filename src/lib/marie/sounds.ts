/* Gestionnaire audio « Marie » — Web Audio API.
   - talk.mp3 : la « voix » jouée en boucle pendant que le texte défile.
   - selector/choice/add : petits sons d'interface.
   Gère le déverrouillage iOS (geste utilisateur requis) et le préchargement. */

type SndName = "talk" | "choice" | "selector" | "add";

const SND: Record<SndName, string> = {
  talk: "/marie/sounds/talk.mp3",
  choice: "/marie/sounds/choice.wav",
  selector: "/marie/sounds/selector.wav",
  add: "/marie/sounds/add.wav",
};

let ctx: AudioContext | null = null;
let unlocked = false;
const buffers: Partial<Record<SndName, AudioBuffer>> = {};
const decoding: Partial<Record<SndName, boolean>> = {};

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    // iOS 16.5+ : joue même si l'interrupteur « silencieux » est activé.
    try {
      const nav = navigator as unknown as { audioSession?: { type: string } };
      if (nav.audioSession) nav.audioSession.type = "playback";
    } catch {
      /* ignore */
    }
  }
  return ctx;
}

export function preloadSounds(): void {
  const c = getCtx();
  if (!c) return;
  (Object.keys(SND) as SndName[]).forEach((k) => {
    if (buffers[k] || decoding[k]) return;
    decoding[k] = true;
    fetch(SND[k])
      .then((r) => r.arrayBuffer())
      .then((b) =>
        c.decodeAudioData(
          b,
          (x) => {
            buffers[k] = x;
          },
          () => {
            decoding[k] = false;
          },
        ),
      )
      .catch(() => {
        decoding[k] = false;
      });
  });
}

/** À appeler dans un geste utilisateur (déverrouille l'audio sur iOS). */
export function unlockAudio(): void {
  const c = getCtx();
  if (!c) return;
  try {
    if (c.state !== "running") c.resume();
    if (!unlocked) {
      const s = c.createBufferSource();
      s.buffer = c.createBuffer(1, 1, 22050);
      s.connect(c.destination);
      s.start(0);
      unlocked = true;
    }
    preloadSounds();
  } catch {
    /* ignore */
  }
}

export function resumeAudio(): void {
  try {
    if (ctx && ctx.state !== "running") ctx.resume();
  } catch {
    /* ignore */
  }
}

export function playSound(
  name: SndName,
  loop = false,
  gain = 1,
): AudioBufferSourceNode | null {
  try {
    if (!ctx) return null;
    if (ctx.state !== "running") ctx.resume();
    const buf = buffers[name];
    if (!buf) return null;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = loop;
    let out: AudioNode = src;
    if (gain !== 1) {
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(g);
      out = g;
    }
    out.connect(ctx.destination);
    src.start();
    return src;
  } catch {
    return null;
  }
}

export type { SndName };
