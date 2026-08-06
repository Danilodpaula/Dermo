import styled, { css } from 'styled-components'

const buttonReset = css`
  appearance: none;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  padding: 0;
`

export const Page = styled.main`
  flex: 1;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
  color: var(--text);
`

export const Hud = styled.header`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 16px;
  padding: 14px 28px;
  background: var(--text);
  color: var(--bg);

  @media (max-width: 960px) {
    grid-template-columns: 1fr auto;
    padding: 12px 16px;
  }
`

export const HudSide = styled.div<{ $end?: boolean }>`
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: ${({ $end }) => ($end ? 'flex-end' : 'flex-start')};

  @media (max-width: 960px) {
    justify-content: ${({ $end }) => ($end ? 'flex-end' : 'flex-start')};
  }
`

export const HudCenter = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 960px) {
    grid-column: 1 / -1;
    order: 3;
  }
`

export const HudRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  white-space: nowrap;
`

export const Content = styled.section`
  flex: 1;
  width: min(100%, 1440px);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding: 28px 28px 32px;

  @media (max-width: 960px) {
    gap: 20px;
    padding: 20px 16px 24px;
  }
`

export const TopRow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: start;
  gap: 20px;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
    justify-items: center;
  }
`

export const ActionRail = styled.div<{ $end?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $end }) => ($end ? 'flex-end' : 'flex-start')};
  gap: 16px;

  @media (max-width: 960px) {
    justify-content: center;
    order: ${({ $end }) => ($end ? 3 : 1)};
    gap: 12px;
  }
`

export const ActionButton = styled.button`
  ${buttonReset};
  position: relative;
  display: grid;
  place-items: center;
  inline-size: 72px;
  block-size: 72px;
  cursor: pointer;

  @media (max-width: 640px) {
    inline-size: 60px;
    block-size: 60px;
  }
`

export const ActionButtonShape = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
`

export const ActionButtonIcon = styled.span`
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  inline-size: 100%;
  block-size: 100%;
`

export const WordMark = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  justify-self: center;

  @media (max-width: 640px) {
    gap: 4px;
  }
`

export const CenterStage = styled.section`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
`

export const Board = styled.div`
  --cell-size: 68px;

  display: grid;
  grid-template-columns: repeat(5, var(--cell-size));
  gap: 10px;

  @media (max-width: 960px) {
    --cell-size: 58px;
  }

  @media (max-width: 640px) {
    --cell-size: 48px;
    gap: 8px;
  }
`

export const BoardCell = styled.span`
  inline-size: var(--cell-size);
  aspect-ratio: 1;
`

export const BoardCellSurface = styled.span<{ $background: string }>`
  position: relative;
  display: grid;
  place-items: center;
  inline-size: 100%;
  block-size: 100%;
  border-radius: 8px;
  background: ${({ $background }) => $background};
`

export const BoardCellShape = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
`

export const BoardCellGlyph = styled.span`
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  inline-size: 100%;
  block-size: 100%;
`

export const StatusLine = styled.p`
  min-height: 27px;
  margin: 0;
  text-align: center;
  font-size: 16px;
`

export const KeyboardViewport = styled.div`
  width: 100%;
  overflow-x: auto;
  padding-bottom: 4px;
`

export const Keyboard = styled.div`
  min-width: 820px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-inline: 8px;
`

export const KeyboardRow = styled.div<{ $template: string; $width: string }>`
  display: grid;
  grid-template-columns: ${({ $template }) => $template};
  gap: 10px;
  width: ${({ $width }) => $width};
  margin: 0 auto;
`

export const KeyButton = styled.button`
  ${buttonReset};
  position: relative;
  display: grid;
  place-items: center;
  inline-size: 100%;
  aspect-ratio: 130 / 62;
  cursor: pointer;

  &:disabled {
    cursor: default;
  }
`

export const KeySurface = styled.span<{ $background: string }>`
  position: relative;
  display: grid;
  place-items: center;
  inline-size: 100%;
  block-size: 100%;
  border-radius: 8px;
  background: ${({ $background }) => $background};
`

export const KeyShape = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
`

export const KeyGlyph = styled.span`
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  inline-size: 100%;
  block-size: 100%;
`

export const DialogOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.15);
`

export const DialogPanel = styled.section`
  width: min(100%, 480px);
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px;
  border: 1px solid var(--text);
  border-radius: 8px;
  background: var(--bg);
  box-shadow: var(--shadow);
`

export const DialogTitle = styled.h2`
  margin: 0;
  font-size: 28px;
  line-height: 1.2;
`

export const DialogText = styled.p`
  margin: 0;
  font-size: 16px;
`

export const OptionGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`

export const OptionLabel = styled.p`
  margin: 0;
  font-size: 14px;
  text-transform: uppercase;
`

export const OptionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`

export const OptionButton = styled.button<{ $selected: boolean }>`
  ${buttonReset};
  min-height: 44px;
  padding: 10px 14px;
  border: 1px solid var(--text);
  border-radius: 8px;
  background: ${({ $selected }) => ($selected ? 'var(--text)' : 'var(--bg)')};
  color: ${({ $selected }) => ($selected ? 'var(--bg)' : 'var(--text)')};
  cursor: pointer;
`

export const DialogActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
`

const dialogButtonBase = css`
  ${buttonReset};
  min-height: 44px;
  padding: 10px 16px;
  border-radius: 8px;
  border: 1px solid var(--text);
  cursor: pointer;
`

export const PrimaryButton = styled.button`
  ${dialogButtonBase};
  background: var(--text);
  color: var(--bg);
`

export const SecondaryButton = styled.button`
  ${dialogButtonBase};
  background: var(--bg);
  color: var(--text);
`

export const InfoList = styled.ul`
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`
