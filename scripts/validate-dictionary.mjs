import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const WORD_LENGTH = 5
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dictionaryDirectory = path.join(projectRoot, 'dictionary')

function normalizeWord(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
}

function parseList(rawText) {
  return rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}

function assertValidList(name, words) {
  const normalizedWords = words.map(normalizeWord)

  assert(
    normalizedWords.every((word) => word.length === WORD_LENGTH),
    `${name} contains an entry that is not five letters after normalization.`,
  )
  assert(
    new Set(normalizedWords).size === normalizedWords.length,
    `${name} contains duplicate normalized entries.`,
  )

  return new Set(normalizedWords)
}

const [
  acceptedRaw,
  answersRaw,
  exclusionsRaw,
  inclusionsRaw,
  acceptedInclusionsRaw,
  negativeRaw,
  continentsRaw,
  statesRaw,
  countriesRaw,
] = await Promise.all([
  readFile(path.join(dictionaryDirectory, 'accepted.txt'), 'utf8'),
  readFile(path.join(dictionaryDirectory, 'answers.txt'), 'utf8'),
  readFile(path.join(dictionaryDirectory, 'answer-exclusions.txt'), 'utf8'),
  readFile(path.join(dictionaryDirectory, 'answer-inclusions.txt'), 'utf8'),
  readFile(path.join(dictionaryDirectory, 'accepted-inclusions.txt'), 'utf8'),
  readFile(path.join(dictionaryDirectory, 'negativas.txt'), 'utf8'),
  readFile(path.join(dictionaryDirectory, 'continentes.txt'), 'utf8'),
  readFile(path.join(dictionaryDirectory, 'estados-br.txt'), 'utf8'),
  readFile(path.join(dictionaryDirectory, 'paises.txt'), 'utf8'),
])
const acceptedWords = parseList(acceptedRaw)
const answerWords = parseList(answersRaw)
const acceptedSet = assertValidList('accepted.txt', acceptedWords)
const answerSet = assertValidList('answers.txt', answerWords)
const excludedSet = new Set(parseList(exclusionsRaw).map(normalizeWord))
const includedSet = new Set(parseList(inclusionsRaw).map(normalizeWord))
const acceptedInclusionSet = new Set(parseList(acceptedInclusionsRaw).map(normalizeWord))
const negativeSet = new Set(parseList(negativeRaw).map(normalizeWord))
const properGeographicSet = new Set(
  [continentsRaw, statesRaw, countriesRaw].flatMap((rawText) =>
    parseList(rawText).map(normalizeWord),
  ),
)

assert(acceptedWords.length >= 8000, `Expected at least 8000 accepted guesses, got ${acceptedWords.length}.`)
assert(answerWords.length === 1000, `Expected exactly 1000 answers, got ${answerWords.length}.`)
assert(
  [...answerSet].every((word) => acceptedSet.has(word)),
  'Every answer must also be accepted as a guess.',
)
assert(
  [...answerSet].every((word) => !excludedSet.has(word)),
  'An explicitly excluded word is present in the answer list.',
)
assert(
  [...includedSet].every((word) => answerSet.has(word)),
  'An explicitly included word is missing from the answer list.',
)
assert(
  [...acceptedInclusionSet].every((word) => acceptedSet.has(word)),
  'An explicitly accepted word is missing from the accepted dictionary.',
)
assert(
  [...acceptedSet].every((word) => !negativeSet.has(word)),
  'A blocked word is present in the accepted dictionary.',
)
assert(
  [...answerSet].every((word) => !properGeographicSet.has(word)),
  'A proper geographic name is present in the answer list.',
)
assert(
  [...answerSet].every((word) => !/[KWY]/.test(word)),
  'An answer contains a letter reserved for foreign words.',
)

const requiredGuesses = [
  'dermo',
  'termo',
  'casal',
  'livro',
  'nuvem',
  'sagaz',
  'amora',
  'mundo',
  'noite',
  'folha',
  'porta',
  'campo',
  'pedra',
  'praia',
  'festa',
  'carro',
  'tempo',
  'forte',
  'ideia',
  'jovem',
  'homem',
  'coisa',
]
const requiredAnswers = [
  'termo',
  'livro',
  'nuvem',
  'mundo',
  'noite',
  'folha',
  'porta',
  'campo',
  'festa',
  'carro',
  'tempo',
  'forte',
  'jovem',
  'homem',
  'coisa',
  'saúde',
  'amora',
  'sagaz',
]

for (const word of requiredGuesses) {
  assert(acceptedSet.has(normalizeWord(word)), `Expected common guess ${word} to be accepted.`)
}

for (const word of requiredAnswers) {
  assert(answerSet.has(normalizeWord(word)), `Expected familiar answer ${word} in the answer pool.`)
}

console.log(`Dictionary validated: ${acceptedWords.length} guesses, ${answerWords.length} answers.`)
