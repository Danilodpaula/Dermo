import type { LetterResult, PlayedGuess } from './types'

const letterResultRank: Record<LetterResult, number> = {
  absent: 0,
  present: 1,
  correct: 2,
}

export function evaluateGuess(guess: string, target: string): LetterResult[] {
  const result: LetterResult[] = Array.from({ length: target.length }, () => 'absent')
  const remainingLetterFrequency = new Map<string, number>()

  for (let index = 0; index < target.length; index += 1) {
    if (guess[index] === target[index]) {
      result[index] = 'correct'
      continue
    }

    const letter = target[index]

    remainingLetterFrequency.set(letter, (remainingLetterFrequency.get(letter) ?? 0) + 1)
  }

  for (let index = 0; index < target.length; index += 1) {
    if (result[index] === 'correct') {
      continue
    }

    const letter = guess[index]
    const remainingFrequency = remainingLetterFrequency.get(letter) ?? 0

    if (remainingFrequency > 0) {
      result[index] = 'present'
      remainingLetterFrequency.set(letter, remainingFrequency - 1)
    }
  }

  return result
}

export function buildKeyboardResults(guesses: PlayedGuess[]) {
  const keyboardResults: Record<string, LetterResult> = {}

  for (const guess of guesses) {
    for (let index = 0; index < guess.value.length; index += 1) {
      const letter = guess.value[index]
      const nextResult = guess.evaluation[index]
      const previousResult = keyboardResults[letter]

      if (!previousResult || letterResultRank[nextResult] > letterResultRank[previousResult]) {
        keyboardResults[letter] = nextResult
      }
    }
  }

  return keyboardResults
}
