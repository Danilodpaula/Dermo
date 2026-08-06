import { useEffect, useMemo, useState, type ComponentType } from 'react'
import type { AnimatedAssetComponentProps } from '@shared/animatedAsset'
import {
  Apagar,
  Coracao,
  CoracaoQuebrado,
  DoisPontos,
  Enter,
  Estatistica,
  Gear,
  Interrogacao,
  LetraA,
  LetraAAgudo,
  LetraB,
  LetraC,
  LetraD,
  LetraE,
  LetraF,
  LetraG,
  LetraH,
  LetraI,
  LetraIAgudo,
  LetraJ,
  LetraK,
  LetraL,
  LetraM,
  LetraN,
  LetraO,
  LetraP,
  LetraQ,
  LetraR,
  LetraS,
  LetraT,
  LetraU,
  LetraV,
  LetraW,
  LetraX,
  LetraY,
  LetraZ,
  NumeroCinco,
  NumeroDois,
  NumeroNove,
  NumeroOito,
  NumeroQuatro,
  NumeroSeis,
  NumeroSete,
  NumeroTres,
  NumeroUm,
  NumeroZero,
  QuadradoBorda,
  QuadradoPreenchido,
  QuadradoSelecionado,
  QuadradoSimples,
  Relogio,
  Retangulo,
  Seta,
  Som,
  SomMutado,
} from '@/assets'
import { answerWords, validWords, normalizeWordToken } from '../../game/dictionary'
import {
  HARD_MODE_DURATION_SECONDS,
  MAX_LIVES,
  WORD_LENGTH,
  type CellState,
  type GameMode,
  type LetterResult,
} from '../../game/types'
import { useAmbientMusic } from '../../game/useAmbientMusic'
import { useTermoGame } from '../../game/useTermoGame'
import * as S from './styles'

type AssetComponent = ComponentType<AnimatedAssetComponentProps>
type PanelType = 'help' | 'stats' | 'settings' | null
type BoardCellData = {
  letter: string
  state: CellState
}
type SurfaceVisual = {
  background: string
  contentColor: string
  shapeColor: string
}
type KeyboardKeyData =
  | {
      id: string
      type: 'letter'
      value: keyof typeof letterAssets
    }
  | {
      id: string
      type: 'icon'
      asset: AssetComponent
      label: string
      glyphSize: string
    }

type KeyboardRowData = {
  width: string
  template: string
  keys: KeyboardKeyData[]
}

const MODE_PREFERENCE_KEY = 'dermo:mode'
const ANIMATION_INTERVAL_MS = 150

const letterAssets: Record<string, AssetComponent> = {
  A: LetraA,
  B: LetraB,
  C: LetraC,
  D: LetraD,
  E: LetraE,
  F: LetraF,
  G: LetraG,
  H: LetraH,
  I: LetraI,
  J: LetraJ,
  K: LetraK,
  L: LetraL,
  M: LetraM,
  N: LetraN,
  O: LetraO,
  P: LetraP,
  Q: LetraQ,
  R: LetraR,
  S: LetraS,
  T: LetraT,
  U: LetraU,
  V: LetraV,
  W: LetraW,
  X: LetraX,
  Y: LetraY,
  Z: LetraZ,
}

const numberAssets: Record<string, AssetComponent> = {
  '0': NumeroZero,
  '1': NumeroUm,
  '2': NumeroDois,
  '3': NumeroTres,
  '4': NumeroQuatro,
  '5': NumeroCinco,
  '6': NumeroSeis,
  '7': NumeroSete,
  '8': NumeroOito,
  '9': NumeroNove,
}

const logoAssets = [LetraD, LetraE, LetraR, LetraM, LetraO]
const modePrefixAssets = [LetraM, LetraO, LetraD, LetraO]
const easyModeAssets = [LetraF, LetraAAgudo, LetraC, LetraI, LetraL]
const hardModeAssets = [LetraD, LetraI, LetraF, LetraIAgudo, LetraC, LetraI, LetraL]
const noTimerAssets = [LetraL, LetraI, LetraV, LetraR, LetraE]

function readStoredModePreference(): GameMode {
  if (typeof window === 'undefined') {
    return 'easy'
  }

  return window.localStorage.getItem(MODE_PREFERENCE_KEY) === 'hard' ? 'hard' : 'easy'
}

function createLetterKey(value: keyof typeof letterAssets): KeyboardKeyData {
  return {
    id: value,
    type: 'letter',
    value,
  }
}

function createIconKey(
  id: string,
  asset: AssetComponent,
  label: string,
  glyphSize: string,
): KeyboardKeyData {
  return {
    id,
    type: 'icon',
    asset,
    label,
    glyphSize,
  }
}

const keyboardRows: KeyboardRowData[] = [
  {
    width: '100%',
    template: 'repeat(10, minmax(0, 1fr))',
    keys: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map(createLetterKey),
  },
  {
    width: '94%',
    template: 'repeat(10, minmax(0, 1fr))',
    keys: [
      ...['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'].map(createLetterKey),
      createIconKey('delete', Apagar, 'Apagar', '34%'),
    ],
  },
  {
    width: '86%',
    template: 'repeat(7, minmax(0, 1fr)) 1.45fr',
    keys: [
      ...['Z', 'X', 'C', 'V', 'B', 'N', 'M'].map(createLetterKey),
      createIconKey('enter', Enter, 'Enter', '42%'),
    ],
  },
]

const cellShapeMap: Record<CellState, AssetComponent> = {
  active: QuadradoSelecionado,
  filled: QuadradoSimples,
  correct: QuadradoPreenchido,
  present: QuadradoSimples,
  absent: QuadradoPreenchido,
  empty: QuadradoBorda,
}

function buildBoardRows({
  guesses,
  currentGuess,
  isPlaying,
}: {
  guesses: Array<{ value: string; evaluation: LetterResult[] }>
  currentGuess: string
  isPlaying: boolean
}) {
  const rows: BoardCellData[][] = []

  for (const guess of guesses) {
    rows.push(
      guess.value.split('').map((letter, index) => ({
        letter,
        state: guess.evaluation[index],
      })),
    )
  }

  if (rows.length < MAX_LIVES) {
    const currentRow: BoardCellData[] = Array.from({ length: WORD_LENGTH }, (_, index) => {
      const letter = currentGuess[index] ?? ''

      if (letter) {
        return {
          letter,
          state: 'filled',
        }
      }

      return {
        letter: '',
        state: isPlaying && index === currentGuess.length ? 'active' : 'empty',
      }
    })

    rows.push(currentRow)
  }

  while (rows.length < MAX_LIVES) {
    rows.push(
      Array.from({ length: WORD_LENGTH }, () => ({
        letter: '',
        state: 'empty' as const,
      })),
    )
  }

  return rows
}

function getBoardCellVisual(state: CellState): SurfaceVisual {
  if (state === 'correct') {
    return {
      background: 'var(--text)',
      contentColor: 'var(--bg)',
      shapeColor: 'var(--bg)',
    }
  }

  if (state === 'absent') {
    return {
      background: 'var(--muted)',
      contentColor: 'var(--text)',
      shapeColor: 'var(--text)',
    }
  }

  return {
    background: 'transparent',
    contentColor: 'var(--text)',
    shapeColor: 'var(--text)',
  }
}

function getKeyboardVisual(result?: LetterResult): SurfaceVisual {
  if (result === 'correct') {
    return {
      background: 'var(--text)',
      contentColor: 'var(--bg)',
      shapeColor: 'var(--bg)',
    }
  }

  if (result === 'absent') {
    return {
      background: 'var(--muted)',
      contentColor: 'var(--text)',
      shapeColor: 'var(--text)',
    }
  }

  return {
    background: 'transparent',
    contentColor: 'var(--text)',
    shapeColor: 'var(--text)',
  }
}

function formatTimerDigits(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${minutes.toString().padStart(2, '0')}${seconds.toString().padStart(2, '0')}`
}

function renderAssetLine(assets: AssetComponent[], size: string, color: string, keyPrefix: string) {
  return assets.map((Asset, index) => (
    <Asset
      key={`${keyPrefix}-${index}`}
      color={color}
      intervalMs={ANIMATION_INTERVAL_MS}
      size={size}
    />
  ))
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: AssetComponent
  label: string
  onClick: () => void
}) {
  return (
    <S.ActionButton aria-label={label} onClick={onClick} type="button">
      <S.ActionButtonShape aria-hidden="true">
        <QuadradoBorda
          color="var(--text)"
          height="100%"
          intervalMs={ANIMATION_INTERVAL_MS}
          width="100%"
        />
      </S.ActionButtonShape>
      <S.ActionButtonIcon>
        <Icon color="var(--text)" intervalMs={ANIMATION_INTERVAL_MS} size="42%" />
      </S.ActionButtonIcon>
    </S.ActionButton>
  )
}

function BoardCell({ cell }: { cell: BoardCellData }) {
  const Shape = cellShapeMap[cell.state]
  const visual = getBoardCellVisual(cell.state)
  const LetterAsset = cell.letter ? letterAssets[cell.letter] : null

  return (
    <S.BoardCell>
      <S.BoardCellSurface $background={visual.background}>
        <S.BoardCellShape aria-hidden="true">
          <Shape
            color={visual.shapeColor}
            height="100%"
            intervalMs={ANIMATION_INTERVAL_MS}
            width="100%"
          />
        </S.BoardCellShape>
        <S.BoardCellGlyph>
          {LetterAsset ? (
            <LetterAsset
              color={visual.contentColor}
              intervalMs={ANIMATION_INTERVAL_MS}
              size="58%"
            />
          ) : null}
        </S.BoardCellGlyph>
      </S.BoardCellSurface>
    </S.BoardCell>
  )
}

function KeyboardKey({
  item,
  result,
  disabled,
  onPress,
}: {
  item: KeyboardKeyData
  result?: LetterResult
  disabled: boolean
  onPress: () => void
}) {
  const Asset = item.type === 'letter' ? letterAssets[item.value] : item.asset
  const label = item.type === 'letter' ? item.value : item.label
  const glyphSize = item.type === 'letter' ? '56%' : item.glyphSize
  const visual = item.type === 'letter' ? getKeyboardVisual(result) : getKeyboardVisual()

  return (
    <S.KeyButton aria-label={label} disabled={disabled} onClick={onPress} type="button">
      <S.KeySurface $background={visual.background}>
        <S.KeyShape aria-hidden="true">
          <Retangulo
            color={visual.shapeColor}
            height="100%"
            intervalMs={ANIMATION_INTERVAL_MS}
            width="100%"
          />
        </S.KeyShape>
        <S.KeyGlyph>
          <Asset
            color={visual.contentColor}
            intervalMs={ANIMATION_INTERVAL_MS}
            size={glyphSize}
          />
        </S.KeyGlyph>
      </S.KeySurface>
    </S.KeyButton>
  )
}

export function HomePage() {
  const [modePreference, setModePreference] = useState<GameMode>(readStoredModePreference)
  const [activePanel, setActivePanel] = useState<PanelType>(null)
  const game = useTermoGame()
  const shouldPlayMusic = game.status !== 'setup'
  const { isMusicEnabled, setMusicEnabled, toggleMusic } = useAmbientMusic(shouldPlayMusic)

  const displayMode = game.config?.mode ?? modePreference
  const forcedPanel = game.status === 'setup' ? 'setup' : game.status === 'won' || game.status === 'lost' ? 'result' : null
  const visiblePanel = forcedPanel ?? activePanel
  const canInteract = game.status === 'playing' && visiblePanel === null
  const boardRows = useMemo(
    () =>
      buildBoardRows({
        guesses: game.guesses,
        currentGuess: game.currentGuess,
        isPlaying: game.isPlaying,
      }),
    [game.currentGuess, game.guesses, game.isPlaying],
  )
  const livesRow = Array.from({ length: MAX_LIVES }, (_, index) =>
    index < game.remainingLives ? Coracao : CoracaoQuebrado,
  )

  useEffect(() => {
    window.localStorage.setItem(MODE_PREFERENCE_KEY, modePreference)
  }, [modePreference])

  useEffect(() => {
    if (!canInteract) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (event.key === 'Enter') {
        event.preventDefault()
        game.submitGuess()
        return
      }

      if (event.key === 'Backspace') {
        event.preventDefault()
        game.removeLetter()
        return
      }

      const normalizedKey = normalizeWordToken(event.key).slice(0, 1)

      if (!normalizedKey) {
        return
      }

      event.preventDefault()
      game.appendLetter(normalizedKey)
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [canInteract, game])

  const timerDigits = formatTimerDigits(game.remainingSeconds ?? HARD_MODE_DURATION_SECONDS)
  const modeAssets = displayMode === 'hard' ? hardModeAssets : easyModeAssets
  const soundIcon = isMusicEnabled ? Som : SomMutado

  function handleStartGame() {
    game.startGame({
      mode: modePreference,
    })
    setActivePanel(null)
  }

  function handleRestartGame() {
    game.startGame({
      mode: displayMode,
    })
    setActivePanel(null)
  }

  function handleApplySettings() {
    game.startGame({
      mode: modePreference,
    })
    setActivePanel(null)
  }

  return (
    <S.Page>
      <S.Hud>
        <S.HudSide>
          <S.HudRow>
            {renderAssetLine(livesRow, 'clamp(18px, 2vw, 28px)', 'var(--bg)', 'lives')}
          </S.HudRow>
        </S.HudSide>

        <S.HudCenter>
          <S.HudRow aria-label={`Modo ${displayMode === 'hard' ? 'dificil' : 'facil'}`} role="img">
            {renderAssetLine(
              modePrefixAssets,
              'clamp(26px, 2.8vw, 42px)',
              'var(--bg)',
              'mode-prefix',
            )}
            <DoisPontos
              color="var(--bg)"
              intervalMs={ANIMATION_INTERVAL_MS}
              size="clamp(22px, 2.4vw, 34px)"
            />
            {renderAssetLine(
              modeAssets,
              'clamp(26px, 2.8vw, 42px)',
              'var(--bg)',
              `mode-${displayMode}`,
            )}
          </S.HudRow>
        </S.HudCenter>

        <S.HudSide $end>
          {displayMode === 'hard' ? (
            <S.HudRow aria-label={`Tempo restante ${timerDigits.slice(0, 2)}:${timerDigits.slice(2)}`} role="img">
              <Relogio
                color="var(--bg)"
                intervalMs={ANIMATION_INTERVAL_MS}
                size="clamp(22px, 2.4vw, 34px)"
              />
              {timerDigits.slice(0, 2).split('').map((digit, index) => {
                const DigitAsset = numberAssets[digit]

                return (
                  <DigitAsset
                    key={`timer-minute-${index}`}
                    color="var(--bg)"
                    intervalMs={ANIMATION_INTERVAL_MS}
                    size="clamp(26px, 2.8vw, 42px)"
                  />
                )
              })}
              <DoisPontos
                color="var(--bg)"
                intervalMs={ANIMATION_INTERVAL_MS}
                size="clamp(22px, 2.4vw, 34px)"
              />
              {timerDigits.slice(2).split('').map((digit, index) => {
                const DigitAsset = numberAssets[digit]

                return (
                  <DigitAsset
                    key={`timer-second-${index}`}
                    color="var(--bg)"
                    intervalMs={ANIMATION_INTERVAL_MS}
                    size="clamp(26px, 2.8vw, 42px)"
                  />
                )
              })}
            </S.HudRow>
          ) : (
            <S.HudRow aria-label="Sem cronometro" role="img">
              {renderAssetLine(noTimerAssets, 'clamp(26px, 2.8vw, 42px)', 'var(--bg)', 'free')}
            </S.HudRow>
          )}
        </S.HudSide>
      </S.Hud>

      <S.Content>
        <S.TopRow>
          <S.ActionRail>
            <ActionButton icon={Seta} label="Nova rodada" onClick={handleRestartGame} />
            <ActionButton
              icon={Interrogacao}
              label="Regras"
              onClick={() => {
                setActivePanel('help')
              }}
            />
          </S.ActionRail>

          <S.WordMark aria-label="Dermo" role="img">
            {renderAssetLine(logoAssets, 'clamp(56px, 6.2vw, 94px)', 'var(--text)', 'logo')}
          </S.WordMark>

          <S.ActionRail $end>
            <ActionButton icon={soundIcon} label="Musica" onClick={toggleMusic} />
            <ActionButton
              icon={Estatistica}
              label="Resumo"
              onClick={() => {
                setActivePanel('stats')
              }}
            />
            <ActionButton
              icon={Gear}
              label="Ajustes"
              onClick={() => {
                setActivePanel('settings')
              }}
            />
          </S.ActionRail>
        </S.TopRow>

        <S.CenterStage>
          <S.Board aria-label="Tabuleiro da rodada" role="img">
            {boardRows.flatMap((row, rowIndex) =>
              row.map((cell, columnIndex) => (
                <BoardCell cell={cell} key={`${rowIndex}-${columnIndex}-${cell.letter}-${cell.state}`} />
              )),
            )}
          </S.Board>

          <S.StatusLine>{game.message || 'Digite uma palavra e pressione Enter.'}</S.StatusLine>
        </S.CenterStage>

        <S.KeyboardViewport>
          <S.Keyboard>
            {keyboardRows.map((row, rowIndex) => (
              <S.KeyboardRow key={`keyboard-row-${rowIndex}`} $template={row.template} $width={row.width}>
                {row.keys.map((item) => (
                  <KeyboardKey
                    disabled={!canInteract}
                    item={item}
                    key={item.id}
                    onPress={() => {
                      if (!canInteract) {
                        return
                      }

                      if (item.type === 'letter') {
                        game.appendLetter(item.value)
                        return
                      }

                      if (item.id === 'delete') {
                        game.removeLetter()
                        return
                      }

                      game.submitGuess()
                    }}
                    result={item.type === 'letter' ? game.keyboardResults[item.value] : undefined}
                  />
                ))}
              </S.KeyboardRow>
            ))}
          </S.Keyboard>
        </S.KeyboardViewport>
      </S.Content>

      {visiblePanel ? (
        <S.DialogOverlay>
          <S.DialogPanel role="dialog" aria-modal="true">
            {visiblePanel === 'setup' ? (
              <>
                <S.DialogTitle>Pronto para jogar?</S.DialogTitle>
                <S.DialogText>Uma rodada, cinco letras e seis vidas.</S.DialogText>

                <S.OptionGroup>
                  <S.OptionLabel>Modo</S.OptionLabel>
                  <S.OptionRow>
                    <S.OptionButton
                      $selected={modePreference === 'easy'}
                      onClick={() => {
                        setModePreference('easy')
                      }}
                      type="button"
                    >
                      Facil
                    </S.OptionButton>
                    <S.OptionButton
                      $selected={modePreference === 'hard'}
                      onClick={() => {
                        setModePreference('hard')
                      }}
                      type="button"
                    >
                      Dificil
                    </S.OptionButton>
                  </S.OptionRow>
                </S.OptionGroup>

                <S.OptionGroup>
                  <S.OptionLabel>Musica</S.OptionLabel>
                  <S.OptionRow>
                    <S.OptionButton
                      $selected={isMusicEnabled}
                      onClick={() => {
                        setMusicEnabled(true)
                      }}
                      type="button"
                    >
                      Ligada
                    </S.OptionButton>
                    <S.OptionButton
                      $selected={!isMusicEnabled}
                      onClick={() => {
                        setMusicEnabled(false)
                      }}
                      type="button"
                    >
                      Desligada
                    </S.OptionButton>
                  </S.OptionRow>
                </S.OptionGroup>

                <S.DialogActions>
                  <S.PrimaryButton onClick={handleStartGame} type="button">
                    Iniciar rodada
                  </S.PrimaryButton>
                </S.DialogActions>
              </>
            ) : null}

            {visiblePanel === 'help' ? (
              <>
                <S.DialogTitle>Como funciona</S.DialogTitle>
                <S.DialogText>So tentativas validas consomem vida.</S.DialogText>
                <S.InfoList>
                  <li>Palavra com 5 letras.</li>
                  <li>Voce tem 6 vidas por rodada.</li>
                  <li>No dificil, o cronometro encerra a partida.</li>
                  <li>Letras repetidas respeitam a frequencia da palavra secreta.</li>
                  <li>Acentos sao tratados como equivalentes.</li>
                </S.InfoList>
                <S.DialogActions>
                  <S.SecondaryButton
                    onClick={() => {
                      setActivePanel(null)
                    }}
                    type="button"
                  >
                    Fechar
                  </S.SecondaryButton>
                </S.DialogActions>
              </>
            ) : null}

            {visiblePanel === 'stats' ? (
              <>
                <S.DialogTitle>Resumo da rodada</S.DialogTitle>
                <S.InfoList>
                  <li>Modo atual: {displayMode === 'hard' ? 'dificil' : 'facil'}.</li>
                  <li>Vidas restantes: {game.remainingLives}.</li>
                  <li>Tentativas feitas: {game.guesses.length}.</li>
                  <li>Palpites aceitos: {validWords.length} palavras.</li>
                  <li>Respostas selecionadas: {answerWords.length} palavras.</li>
                  <li>Palavras por sessao: 1.</li>
                </S.InfoList>
                <S.DialogActions>
                  <S.SecondaryButton
                    onClick={() => {
                      setActivePanel(null)
                    }}
                    type="button"
                  >
                    Voltar
                  </S.SecondaryButton>
                </S.DialogActions>
              </>
            ) : null}

            {visiblePanel === 'settings' ? (
              <>
                <S.DialogTitle>Ajustes da rodada</S.DialogTitle>
                <S.OptionGroup>
                  <S.OptionLabel>Modo da proxima rodada</S.OptionLabel>
                  <S.OptionRow>
                    <S.OptionButton
                      $selected={modePreference === 'easy'}
                      onClick={() => {
                        setModePreference('easy')
                      }}
                      type="button"
                    >
                      Facil
                    </S.OptionButton>
                    <S.OptionButton
                      $selected={modePreference === 'hard'}
                      onClick={() => {
                        setModePreference('hard')
                      }}
                      type="button"
                    >
                      Dificil
                    </S.OptionButton>
                  </S.OptionRow>
                </S.OptionGroup>

                <S.OptionGroup>
                  <S.OptionLabel>Musica</S.OptionLabel>
                  <S.OptionRow>
                    <S.OptionButton
                      $selected={isMusicEnabled}
                      onClick={() => {
                        setMusicEnabled(true)
                      }}
                      type="button"
                    >
                      Ligada
                    </S.OptionButton>
                    <S.OptionButton
                      $selected={!isMusicEnabled}
                      onClick={() => {
                        setMusicEnabled(false)
                      }}
                      type="button"
                    >
                      Desligada
                    </S.OptionButton>
                  </S.OptionRow>
                </S.OptionGroup>

                <S.DialogActions>
                  <S.SecondaryButton
                    onClick={() => {
                      setActivePanel(null)
                    }}
                    type="button"
                  >
                    Cancelar
                  </S.SecondaryButton>
                  <S.PrimaryButton onClick={handleApplySettings} type="button">
                    Aplicar e reiniciar
                  </S.PrimaryButton>
                </S.DialogActions>
              </>
            ) : null}

            {visiblePanel === 'result' ? (
              <>
                <S.DialogTitle>{game.status === 'won' ? 'Rodada concluida' : 'Rodada encerrada'}</S.DialogTitle>
                <S.DialogText>
                  {game.status === 'won'
                    ? `Voce encontrou ${game.revealedWord ?? 'a palavra'}.`
                    : `A palavra secreta era ${game.revealedWord ?? 'desconhecida'}.`}
                </S.DialogText>
                <S.DialogActions>
                  <S.SecondaryButton
                    onClick={game.resetToSetup}
                    type="button"
                  >
                    Voltar ao inicio
                  </S.SecondaryButton>
                  <S.PrimaryButton onClick={handleRestartGame} type="button">
                    Jogar novamente
                  </S.PrimaryButton>
                </S.DialogActions>
              </>
            ) : null}
          </S.DialogPanel>
        </S.DialogOverlay>
      ) : null}
    </S.Page>
  )
}
