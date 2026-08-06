import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SOURCE_COMMIT = '93ba2a6f3b2f85262fba72df09d448c6bb2fa50a'
const SOURCE_BASE_URL = `https://raw.githubusercontent.com/fserb/pt-br/${SOURCE_COMMIT}`
const ANSWER_LIMIT = 1000
const WORD_LENGTH = 5
const PORTUGUESE_WORD_PATTERN = /^[a-záàâãéêíóôõúüç]+$/iu

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dictionaryDirectory = path.join(projectRoot, 'dictionary')

function stripDiacritics(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function normalizeWord(value) {
  return stripDiacritics(value).toUpperCase().replace(/[^A-Z]/g, '')
}

function isFiveLetterPortugueseWord(value) {
  return PORTUGUESE_WORD_PATTERN.test(value) && normalizeWord(value).length === WORD_LENGTH
}

function parseList(rawText) {
  return rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
}

async function fetchSource(relativePath) {
  const response = await fetch(`${SOURCE_BASE_URL}/${encodeURI(relativePath)}`)

  if (!response.ok) {
    throw new Error(`Unable to fetch ${relativePath}: ${response.status} ${response.statusText}`)
  }

  return response.text()
}

function parseIcf(rawText) {
  const entries = []

  for (const line of parseList(rawText)) {
    const separatorIndex = line.lastIndexOf(',')

    if (separatorIndex < 1) {
      continue
    }

    const display = line.slice(0, separatorIndex).trim().normalize('NFC').toLocaleLowerCase('pt-BR')
    const score = Number(line.slice(separatorIndex + 1))

    if (!Number.isFinite(score) || !isFiveLetterPortugueseWord(display)) {
      continue
    }

    entries.push({
      display,
      normalized: normalizeWord(display),
      score,
    })
  }

  return entries
}

function toNormalizedSet(rawText) {
  return new Set(parseList(rawText).map(normalizeWord).filter((word) => word.length === WORD_LENGTH))
}

function serializeWordList(header, words) {
  return `${header.map((line) => `# ${line}`).join('\n')}\n${words.join('\n')}\n`
}

async function main() {
  const [lexiconRaw, conjugationsRaw, icfRaw, negativeRaw, continentsRaw, statesRaw, countriesRaw] =
    await Promise.all([
      fetchSource('lexico'),
      fetchSource('conjugações'),
      fetchSource('icf'),
      fetchSource('listas/negativas'),
      fetchSource('listas/continentes'),
      fetchSource('listas/estados-br'),
      fetchSource('listas/paises'),
    ])
  const [exclusionsRaw, inclusionsRaw, acceptedInclusionsRaw] = await Promise.all([
    readFile(path.join(dictionaryDirectory, 'answer-exclusions.txt'), 'utf8'),
    readFile(path.join(dictionaryDirectory, 'answer-inclusions.txt'), 'utf8'),
    readFile(path.join(dictionaryDirectory, 'accepted-inclusions.txt'), 'utf8'),
  ])

  const variantsByNormalizedWord = new Map()

  for (const rawWord of [...parseList(lexiconRaw), ...parseList(conjugationsRaw)]) {
    const display = rawWord.normalize('NFC').toLocaleLowerCase('pt-BR')

    if (!isFiveLetterPortugueseWord(display)) {
      continue
    }

    const normalized = normalizeWord(display)
    const variants = variantsByNormalizedWord.get(normalized) ?? new Set()

    variants.add(display)
    variantsByNormalizedWord.set(normalized, variants)
  }

  const icfEntries = parseIcf(icfRaw)
  const preferredDisplayByNormalizedWord = new Map()

  for (const entry of icfEntries) {
    const variants = variantsByNormalizedWord.get(entry.normalized)

    if (
      variants?.has(entry.display) &&
      !preferredDisplayByNormalizedWord.has(entry.normalized)
    ) {
      preferredDisplayByNormalizedWord.set(entry.normalized, entry.display)
    }
  }

  const blockedWords = toNormalizedSet(negativeRaw)
  const acceptedEntries = []

  for (const [normalized, variants] of variantsByNormalizedWord) {
    if (blockedWords.has(normalized)) {
      continue
    }

    const display =
      preferredDisplayByNormalizedWord.get(normalized) ??
      [...variants].sort((left, right) => left.localeCompare(right, 'pt-BR'))[0]

    acceptedEntries.push({ display, normalized })
  }

  for (const display of parseList(acceptedInclusionsRaw)) {
    const normalized = normalizeWord(display)

    if (!isFiveLetterPortugueseWord(display) || blockedWords.has(normalized)) {
      throw new Error(`Invalid manually accepted word "${display}".`)
    }

    if (!acceptedEntries.some((entry) => entry.normalized === normalized)) {
      acceptedEntries.push({
        display: display.normalize('NFC').toLocaleLowerCase('pt-BR'),
        normalized,
      })
    }
  }

  acceptedEntries.sort((left, right) => left.display.localeCompare(right.display, 'pt-BR'))

  const acceptedNormalizedWords = new Set(acceptedEntries.map((entry) => entry.normalized))
  const properGeographicNames = new Set([
    ...toNormalizedSet(continentsRaw),
    ...toNormalizedSet(statesRaw),
    ...toNormalizedSet(countriesRaw),
  ])
  const answerExclusions = toNormalizedSet(exclusionsRaw)
  const answerInclusions = toNormalizedSet(inclusionsRaw)
  const selectedAnswerKeys = new Set()
  const answerEntries = []

  for (const normalized of answerInclusions) {
    const acceptedEntry = acceptedEntries.find((entry) => entry.normalized === normalized)

    if (!acceptedEntry) {
      throw new Error(`Required answer "${normalized}" is not present in the accepted dictionary.`)
    }

    if (
      blockedWords.has(normalized) ||
      properGeographicNames.has(normalized) ||
      answerExclusions.has(normalized)
    ) {
      throw new Error(`Required answer "${normalized}" is blocked by an answer filter.`)
    }

    selectedAnswerKeys.add(normalized)
    answerEntries.push({ ...acceptedEntry, score: Number.NEGATIVE_INFINITY })
  }

  for (const entry of icfEntries) {
    if (answerEntries.length === ANSWER_LIMIT) {
      break
    }

    if (
      selectedAnswerKeys.has(entry.normalized) ||
      !acceptedNormalizedWords.has(entry.normalized) ||
      blockedWords.has(entry.normalized) ||
      properGeographicNames.has(entry.normalized) ||
      answerExclusions.has(entry.normalized) ||
      /[KWY]/.test(entry.normalized)
    ) {
      continue
    }

    selectedAnswerKeys.add(entry.normalized)
    answerEntries.push(entry)
  }

  if (answerEntries.length !== ANSWER_LIMIT) {
    throw new Error(`Expected ${ANSWER_LIMIT} answers, generated ${answerEntries.length}.`)
  }

  answerEntries.sort((left, right) => left.display.localeCompare(right.display, 'pt-BR'))

  await Promise.all([
    writeFile(
      path.join(dictionaryDirectory, 'accepted.txt'),
      serializeWordList(
        [
          'Palavras aceitas como tentativa.',
          `Gerado de fserb/pt-br @ ${SOURCE_COMMIT}.`,
          'Não editar manualmente; use npm run dictionary:generate.',
        ],
        acceptedEntries.map((entry) => entry.display),
      ),
      'utf8',
    ),
    writeFile(
      path.join(dictionaryDirectory, 'answers.txt'),
      serializeWordList(
        [
          'Respostas comuns selecionadas por frequência e filtros de qualidade.',
          `Gerado de fserb/pt-br @ ${SOURCE_COMMIT}.`,
          'Não editar manualmente; ajuste answer-exclusions.txt e regenere.',
        ],
        answerEntries.map((entry) => entry.display),
      ),
      'utf8',
    ),
  ])

  console.log(
    `Generated ${acceptedEntries.length} accepted guesses and ${answerEntries.length} curated answers.`,
  )
}

await main()
