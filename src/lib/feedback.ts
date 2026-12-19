import { useApp } from '../state/store'

/**
 * Sound effects synthesized with Web Audio (no audio files to download),
 * plus vibration. Both respect the user's settings.
 */
type Sound = 'tap' | 'reveal' | 'hide' | 'pass' | 'vote' | 'tick' | 'alarm' | 'win' | 'lose' | 'eliminate'

let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.08, slideTo?: number) {
  const a = audio()
  if (!a) return
  const t0 = a.currentTime + start
  const osc = a.createOscillator()
  const g = a.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur)
  g.gain.setValueAtTime(0, t0)
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g).connect(a.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

const SOUNDS: Record<Sound, () => void> = {
  tap: () => tone(660, 0, 0.06, 'triangle', 0.05),
  reveal: () => {
    tone(392, 0, 0.18, 'sine', 0.07)
    tone(587, 0.08, 0.22, 'sine', 0.06)
  },
  hide: () => tone(520, 0, 0.12, 'sine', 0.05, 330),
  pass: () => {
    tone(523, 0, 0.1, 'triangle', 0.05)
    tone(659, 0.09, 0.12, 'triangle', 0.05)
  },
  vote: () => tone(300, 0, 0.14, 'square', 0.035, 220),
  tick: () => tone(1200, 0, 0.03, 'square', 0.025),
  alarm: () => {
    for (let i = 0; i < 3; i++) tone(880, i * 0.22, 0.16, 'square', 0.05)
  },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.3, 'triangle', 0.06)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.14, 0.32, 'sine', 0.06)),
  eliminate: () => tone(220, 0, 0.45, 'sawtooth', 0.04, 70),
}

const VIBES: Partial<Record<Sound, number | number[]>> = {
  tap: 8,
  reveal: [12, 40, 18],
  pass: 15,
  vote: 20,
  alarm: [120, 80, 120, 80, 200],
  win: [30, 60, 30, 60, 60],
  lose: [80, 60, 80],
  eliminate: [60, 40, 120],
}

let nativeHaptics: null | ((ms: number) => void) = null
// Capacitor native haptics when running inside the Android app; loaded lazily so the web build stays small.
if (typeof window !== 'undefined' && (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()) {
  import('@capacitor/haptics')
    .then(({ Haptics, ImpactStyle }) => {
      nativeHaptics = (ms) => void Haptics.impact({ style: ms > 40 ? ImpactStyle.Heavy : ms > 15 ? ImpactStyle.Medium : ImpactStyle.Light })
    })
    .catch(() => {})
}

export function feedback(kind: Sound) {
  const s = useApp.getState().data.settings
  if (s.sound) {
    try {
      SOUNDS[kind]()
    } catch {
      /* audio unavailable */
    }
  }
  if (s.haptics) {
    const pattern = VIBES[kind]
    if (pattern === undefined) return
    if (nativeHaptics) nativeHaptics(Array.isArray(pattern) ? Math.max(...pattern) : pattern)
    else if ('vibrate' in navigator) {
      try {
        navigator.vibrate(pattern)
      } catch {
        /* not supported */
      }
    }
  }
}
