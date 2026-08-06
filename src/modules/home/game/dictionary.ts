import acceptedRaw from '../../../../dictionary/accepted.txt?raw'
import answersRaw from '../../../../dictionary/answers.txt?raw'
import { WORD_LENGTH } from './types'

export type DictionaryEntry = {
  display: string
  normalized: string
}

const PORTUGUESE_WORD_PATTERN = /^[a-záàâãéêíóôõúüç]+$/iu

function stripDiacritics(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export function normalizeWordToken(value: string) {
  return stripDiacritics(value).toUpperCase().replace(/[^A-Z]/g, '')
}

function parseDictionaryEntries(rawText: string, sourceName: string) {
  const entriesByNormalizedWord = new Map<string, DictionaryEntry>()

  for (const rawLine of rawText.split(/\r?\n/)) {
    const display = rawLine.trim().normalize('NFC').toLocaleLowerCase('pt-BR')

    if (!display || display.startsWith('#')) {
      continue
    }

    const normalized = normalizeWordToken(display)

    if (!PORTUGUESE_WORD_PATTERN.test(display) || normalized.length !== WORD_LENGTH) {
      throw new Error(`Invalid dictionary entry "${rawLine}" in ${sourceName}.`)
    }

    if (entriesByNormalizedWord.has(normalized)) {
      throw new Error(`Duplicate normalized dictionary entry "${normalized}" in ${sourceName}.`)
    }

    entriesByNormalizedWord.set(normalized, { display, normalized })
  }

  return [...entriesByNormalizedWord.values()]
}

const acceptedEntries = parseDictionaryEntries(acceptedRaw, 'accepted.txt')
export const answerEntries = parseDictionaryEntries(answersRaw, 'answers.txt')

export const validWords = acceptedEntries.map((entry) => entry.normalized)
export const validWordSet = new Set(validWords)
export const answerWords = answerEntries.map((entry) => entry.normalized)

for (const answer of answerEntries) {
  if (!validWordSet.has(answer.normalized)) {
    throw new Error(`Answer "${answer.display}" is not accepted as a guess.`)
  }
}

export function pickRandomWords(count: number) {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error(`Requested answer count must be a positive integer. Received ${count}.`)
  }

  if (count > answerEntries.length) {
    throw new Error(
      `Requested ${count} answer words, but only ${answerEntries.length} are available.`,
    )
  }

  const pool = [...answerEntries]

  for (let index = pool.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    const current = pool[index]

    pool[index] = pool[randomIndex]
    pool[randomIndex] = current
  }

  return pool.slice(0, count)
}
