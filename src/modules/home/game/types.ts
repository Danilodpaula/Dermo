export const WORD_LENGTH = 5
export const MAX_LIVES = 6
export const TOTAL_WORDS_PER_SESSION = 1
export const HARD_MODE_DURATION_SECONDS = 5 * 60

export type GameMode = 'easy' | 'hard'
export type GameStatus = 'setup' | 'playing' | 'won' | 'lost'
export type RoundStatus = 'playing' | 'won' | 'lost'

export type LetterResult = 'correct' | 'present' | 'absent'
export type CellState = 'empty' | 'active' | 'filled' | LetterResult

export type PlayedGuess = {
  value: string
  evaluation: LetterResult[]
}

export type GameRound = {
  target: string
  targetDisplay: string
  guesses: PlayedGuess[]
  currentGuess: string
  remainingLives: number
  status: RoundStatus
}

export type GameConfig = {
  mode: GameMode
  wordLength: number
  maxLives: number
  totalWords: number
  hardModeDurationSeconds: number
}

export type GameSession = {
  status: GameStatus
  config: GameConfig | null
  currentRoundIndex: number
  rounds: GameRound[]
  remainingSeconds: number | null
  message: string
  lastTarget: string | null
}
