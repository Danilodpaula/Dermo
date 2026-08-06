import { useCallback, useEffect, useMemo, useState } from 'react'
import { pickRandomWords, validWordSet, type DictionaryEntry } from './dictionary'
import { buildKeyboardResults, evaluateGuess } from './engine'
import {
  HARD_MODE_DURATION_SECONDS,
  MAX_LIVES,
  TOTAL_WORDS_PER_SESSION,
  WORD_LENGTH,
  type GameConfig,
  type GameMode,
  type GameRound,
  type GameSession,
} from './types'

function createRound(target: DictionaryEntry, maxLives: number): GameRound {
  return {
    target: target.normalized,
    targetDisplay: target.display,
    guesses: [],
    currentGuess: '',
    remainingLives: maxLives,
    status: 'playing',
  }
}

function createDefaultConfig(mode: GameMode): GameConfig {
  return {
    mode,
    wordLength: WORD_LENGTH,
    maxLives: MAX_LIVES,
    totalWords: TOTAL_WORDS_PER_SESSION,
    hardModeDurationSeconds: HARD_MODE_DURATION_SECONDS,
  }
}

function createSetupSession(): GameSession {
  return {
    status: 'setup',
    config: null,
    currentRoundIndex: 0,
    rounds: [],
    remainingSeconds: null,
    message: 'Escolha um modo e comece uma rodada.',
    lastTarget: null,
  }
}

function createPlayingSession(config: GameConfig): GameSession {
  const targets = pickRandomWords(config.totalWords)

  return {
    status: 'playing',
    config,
    currentRoundIndex: 0,
    rounds: targets.map((target) => createRound(target, config.maxLives)),
    remainingSeconds: config.mode === 'hard' ? config.hardModeDurationSeconds : null,
    message: 'Digite uma palavra de 5 letras.',
    lastTarget: null,
  }
}

type StartGameParams = {
  mode: GameMode
  totalWords?: number
}

export function useTermoGame() {
  const [session, setSession] = useState<GameSession>(createSetupSession)

  const currentRound = session.rounds[session.currentRoundIndex] ?? null

  const startGame = useCallback(({ mode, totalWords = TOTAL_WORDS_PER_SESSION }: StartGameParams) => {
    const nextConfig = {
      ...createDefaultConfig(mode),
      totalWords,
    }

    setSession(createPlayingSession(nextConfig))
  }, [])

  const resetToSetup = useCallback(() => {
    setSession(createSetupSession())
  }, [])

  const restartGame = useCallback(() => {
    setSession((currentSession) => {
      const nextMode = currentSession.config?.mode ?? 'easy'
      const nextTotalWords = currentSession.config?.totalWords ?? TOTAL_WORDS_PER_SESSION

      return createPlayingSession({
        ...createDefaultConfig(nextMode),
        totalWords: nextTotalWords,
      })
    })
  }, [])

  const appendLetter = useCallback((letter: string) => {
    setSession((currentSession) => {
      if (currentSession.status !== 'playing' || !currentSession.config) {
        return currentSession
      }

      const round = currentSession.rounds[currentSession.currentRoundIndex]

      if (!round || round.currentGuess.length >= currentSession.config.wordLength) {
        return currentSession
      }

      const nextRounds = [...currentSession.rounds]

      nextRounds[currentSession.currentRoundIndex] = {
        ...round,
        currentGuess: `${round.currentGuess}${letter}`,
      }

      return {
        ...currentSession,
        rounds: nextRounds,
        message: '',
      }
    })
  }, [])

  const removeLetter = useCallback(() => {
    setSession((currentSession) => {
      if (currentSession.status !== 'playing') {
        return currentSession
      }

      const round = currentSession.rounds[currentSession.currentRoundIndex]

      if (!round || round.currentGuess.length === 0) {
        return currentSession
      }

      const nextRounds = [...currentSession.rounds]

      nextRounds[currentSession.currentRoundIndex] = {
        ...round,
        currentGuess: round.currentGuess.slice(0, -1),
      }

      return {
        ...currentSession,
        rounds: nextRounds,
        message: '',
      }
    })
  }, [])

  const submitGuess = useCallback(() => {
    setSession((currentSession) => {
      if (currentSession.status !== 'playing' || !currentSession.config) {
        return currentSession
      }

      const round = currentSession.rounds[currentSession.currentRoundIndex]

      if (!round) {
        return currentSession
      }

      if (round.currentGuess.length !== currentSession.config.wordLength) {
        return {
          ...currentSession,
          message: 'Complete as 5 letras antes de enviar.',
        }
      }

      if (!validWordSet.has(round.currentGuess)) {
        return {
          ...currentSession,
          message: 'Essa palavra nao existe no dicionario do jogo.',
        }
      }

      const evaluation = evaluateGuess(round.currentGuess, round.target)
      const remainingLives = round.remainingLives - 1
      const didWin = round.currentGuess === round.target
      const didLose = !didWin && remainingLives === 0

      const nextRounds = [...currentSession.rounds]

      nextRounds[currentSession.currentRoundIndex] = {
        ...round,
        guesses: [...round.guesses, { value: round.currentGuess, evaluation }],
        currentGuess: '',
        remainingLives,
        status: didWin ? 'won' : didLose ? 'lost' : 'playing',
      }

      if (didWin) {
        const isFinalRound = currentSession.currentRoundIndex === currentSession.rounds.length - 1

        if (isFinalRound) {
          return {
            ...currentSession,
            rounds: nextRounds,
            status: 'won',
            message: 'Voce acertou a palavra da rodada.',
            lastTarget: round.targetDisplay,
          }
        }

        return {
          ...currentSession,
          rounds: nextRounds,
          currentRoundIndex: currentSession.currentRoundIndex + 1,
          message: 'Palavra resolvida. Avancando para a proxima.',
          lastTarget: round.targetDisplay,
        }
      }

      if (didLose) {
        return {
          ...currentSession,
          rounds: nextRounds,
          status: 'lost',
          message: `Sem vidas. A palavra era ${round.targetDisplay}.`,
          lastTarget: round.targetDisplay,
        }
      }

      return {
        ...currentSession,
        rounds: nextRounds,
        message: '',
      }
    })
  }, [])

  useEffect(() => {
    if (session.status !== 'playing' || session.config?.mode !== 'hard') {
      return
    }

    const intervalId = window.setInterval(() => {
      setSession((currentSession) => {
        if (
          currentSession.status !== 'playing' ||
          currentSession.config?.mode !== 'hard' ||
          currentSession.remainingSeconds === null
        ) {
          return currentSession
        }

        if (currentSession.remainingSeconds > 1) {
          return {
            ...currentSession,
            remainingSeconds: currentSession.remainingSeconds - 1,
          }
        }

        const round = currentSession.rounds[currentSession.currentRoundIndex]
        const nextRounds = [...currentSession.rounds]

        if (round) {
          nextRounds[currentSession.currentRoundIndex] = {
            ...round,
            status: 'lost',
          }
        }

        return {
          ...currentSession,
          rounds: nextRounds,
          status: 'lost',
          remainingSeconds: 0,
          message: round
            ? `O tempo acabou. A palavra era ${round.targetDisplay}.`
            : 'O tempo acabou.',
          lastTarget: round?.targetDisplay ?? currentSession.lastTarget,
        }
      })
    }, 1000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [session.status, session.config?.mode])

  const keyboardResults = useMemo(
    () => (currentRound ? buildKeyboardResults(currentRound.guesses) : {}),
    [currentRound],
  )

  return {
    status: session.status,
    config: session.config,
    currentRound,
    currentGuess: currentRound?.currentGuess ?? '',
    guesses: currentRound?.guesses ?? [],
    remainingLives: currentRound?.remainingLives ?? MAX_LIVES,
    remainingSeconds: session.remainingSeconds,
    message: session.message,
    revealedWord: session.lastTarget,
    keyboardResults,
    isPlaying: session.status === 'playing',
    startGame,
    restartGame,
    resetToSetup,
    appendLetter,
    removeLetter,
    submitGuess,
  }
}
