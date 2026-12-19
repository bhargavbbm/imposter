import type { ChaosTwist } from './types'
import { pick, type Rng } from './rng'

/**
 * Chaos-mode twists. Engine-backed twists change how the game runs;
 * table rules are shown on screen for the group to follow.
 */
export const TWISTS: ChaosTwist[] = [
  { id: 'reverse', title: 'Reverse order', description: 'Clues go round in reverse order, starting from the end.' },
  { id: 'speed', title: 'Speed clues', description: 'Eight seconds per clue. Hesitate and the table will notice.' },
  { id: 'mystery', title: 'Mystery line-up', description: 'Nobody knows how many imposters there are. Could be one, could be several.' },
  { id: 'wild', title: 'Wild words', description: 'The word pair may come from completely different categories.' },
  { id: 'one-word', title: 'One word only', description: 'Every clue must be a single word. No gestures.' },
  { id: 'rhyme', title: 'Rhyme time', description: 'Each clue has to rhyme with the previous player’s clue.' },
  { id: 'accent', title: 'In character', description: 'Give your clue like a film villain. Badly.' },
  { id: 'silent', title: 'Silent start', description: 'The first lap is mimed. Talking starts in the discussion.' },
  { id: 'emoji', title: 'Emoji face', description: 'Before speaking, make the face of an emoji that fits your word.' },
]

/** Twists the engine itself implements. */
export const ENGINE_TWISTS = new Set(['reverse', 'speed', 'mystery', 'wild'])

export function rollTwist(rng: Rng): ChaosTwist {
  return pick(rng, TWISTS)
}
