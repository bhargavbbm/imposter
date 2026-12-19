import { normalizeWord } from './words'

function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[b.length]
}

function squash(w: string): string {
  return normalizeWord(w)
    .replace(/^(the|a|an) /, '')
    .replace(/ /g, '')
}

/**
 * Lenient match for a typed guess: ignores case, accents, spaces, punctuation and articles,
 * and forgives a small typo on longer words. The group can still override the result.
 */
export function isCorrectGuess(guess: string, answer: string): boolean {
  const g = squash(guess)
  const a = squash(answer)
  if (!g || !a) return false
  if (g === a) return true
  if (a.endsWith('s') && g === a.slice(0, -1)) return true
  if (g.endsWith('s') && a === g.slice(0, -1)) return true
  const tolerance = a.length >= 9 ? 2 : a.length >= 5 ? 1 : 0
  return levenshtein(g, a) <= tolerance
}
