import styled from 'styled-components'

export const Page = styled.main`
  display: flex;
  flex-direction: column;
  flex: 1;
`

export const CenterSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 25px;
  place-content: center;
  place-items: center;
  flex-grow: 1;

  @media (max-width: 1024px) {
    padding: 32px 20px 24px;
    gap: 18px;
  }
`

export const Hero = styled.div`
  position: relative;
  width: 170px;
  height: 179px;
`

export const BaseDisc = styled.div`
  width: 170px;
  height: 170px;
  border-radius: 999px;
  background: var(--bg);
  border: 2px solid var(--text-h);
  position: relative;
  z-index: 0;
  margin: 0 auto;
`

export const FrameworkBadge = styled.div`
  position: absolute;
  z-index: 1;
  top: 38px;
  left: 50%;
  width: 42px;
  height: 20px;
  border-radius: 999px;
  border: 2px solid var(--text-h);
  background: rgba(255, 255, 255, 0.25);
  transform: perspective(2000px) rotateZ(300deg) rotateX(44deg)
    rotateY(39deg) scale(1.4);
  margin-left: -21px;
`

export const ViteBadge = styled.div`
  position: absolute;
  z-index: 0;
  top: 112px;
  left: 50%;
  width: 34px;
  height: 18px;
  border-radius: 6px;
  border: 2px solid var(--text-h);
  background: rgba(0, 0, 0, 0.25);
  transform: perspective(2000px) rotateZ(300deg) rotateX(40deg)
    rotateY(39deg) scale(0.8);
  margin-left: -17px;
`

export const CounterButton = styled.button`
  font-family: var(--mono);
  font-size: 16px;
  padding: 5px 10px;
  border-radius: 5px;
  color: var(--accent);
  background: var(--accent-bg);
  border: 2px solid transparent;
  transition: border-color 0.3s;
  margin-bottom: 24px;

  &:hover {
    border-color: var(--accent-border);
  }

  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
`

export const Ticks = styled.div`
  position: relative;
  width: 100%;

  &::before,
  &::after {
    content: '';
    position: absolute;
    top: -4.5px;
    border: 5px solid transparent;
  }

  &::before {
    left: 0;
    border-left-color: var(--border);
  }

  &::after {
    right: 0;
    border-right-color: var(--border);
  }
`

export const NextSteps = styled.section`
  display: flex;
  border-top: 1px solid var(--border);
  text-align: left;

  @media (max-width: 1024px) {
    flex-direction: column;
    text-align: center;
  }
`

export const NextStepsCard = styled.div`
  flex: 1 1 0;
  padding: 32px;

  @media (max-width: 1024px) {
    padding: 24px 20px;
  }
`

export const DocsCard = styled(NextStepsCard)`
  border-right: 1px solid var(--border);

  @media (max-width: 1024px) {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }
`

export const SocialCard = styled(NextStepsCard)`
  @media (prefers-color-scheme: dark) {
    .button-icon {
      filter: invert(1) brightness(2);
    }
  }
`

export const SectionIcon = styled.svg`
  margin-bottom: 16px;
  width: 22px;
  height: 22px;
`

export const LinksList = styled.ul`
  list-style: none;
  padding: 0;
  display: flex;
  gap: 8px;
  margin: 32px 0 0;

  .logo {
    height: 18px;
  }

  a {
    color: var(--text-h);
    font-size: 16px;
    border-radius: 6px;
    background: var(--social-bg);
    display: flex;
    padding: 6px 12px;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    transition: box-shadow 0.3s;
  }

  a:hover {
    box-shadow: var(--shadow);
  }

  .button-icon {
    height: 18px;
    width: 18px;
  }

  @media (max-width: 1024px) {
    margin-top: 20px;
    flex-wrap: wrap;
    justify-content: center;

    li {
      flex: 1 1 calc(50% - 8px);
    }

    a {
      width: 100%;
      justify-content: center;
    }
  }
`

export const Spacer = styled.section`
  height: 88px;
  border-top: 1px solid var(--border);

  @media (max-width: 1024px) {
    height: 48px;
  }
`
