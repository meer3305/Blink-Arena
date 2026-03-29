export const MODES = {
  classic: { speed: 120, duration: 30, multiplier: 1, mistakesAllowed: Infinity },
  speed_blitz: { speed: 200, duration: 18, multiplier: 2, mistakesAllowed: 5 },
  survival: { speed: 140, duration: 120, multiplier: 1.5, mistakesAllowed: 0 },
  math_attack: { speed: 130, duration: 45, multiplier: 1.25, mistakesAllowed: 3 },
  duel: { speed: 160, duration: 35, multiplier: 1.4, mistakesAllowed: 2 }
}

export function adaptiveDifficulty(stats, mode) {
  const base = MODES[mode]
  const accuracyFactor = stats.accuracy > 85 ? 1.15 : stats.accuracy < 60 ? 0.85 : 1
  const reactionFactor = stats.reactionTimeMs < 500 ? 1.1 : 0.95
  return {
    ...base,
    speed: Math.round(base.speed * accuracyFactor * reactionFactor)
  }
}

export function computeScore({ correct, wrong, combo, mode, powerUp }) {
  const base = Math.max(correct * 10 - wrong * 5, 0)
  const modeMultiplier = MODES[mode].multiplier
  const comboMultiplier = 1 + Math.min(combo, 10) * 0.08
  const powerUpMultiplier = powerUp === 'double_points' ? 2 : 1
  return Math.round(base * modeMultiplier * comboMultiplier * powerUpMultiplier)
}

export function generateMathQuestion(level = 1) {
  const max = Math.min(10 + level * 2, 50)
  const a = Math.ceil(Math.random() * max)
  const b = Math.ceil(Math.random() * max)
  const answer = a + b
  const options = [answer, answer + 2, answer - 3, answer + 5].sort(() => Math.random() - 0.5)
  return { prompt: `${a} + ${b} = ?`, answer, options }
}

export function coachFeedback({ accuracy, reactionTimeMs, missRate }) {
  if (accuracy > 90 && reactionTimeMs < 550) return 'Elite control. Increase difficulty for finals.'
  if (missRate > 35) return 'Focus on timing. Wait for target lock before blinking.'
  return 'Good run. Improve combo consistency to maximize score.'
}
