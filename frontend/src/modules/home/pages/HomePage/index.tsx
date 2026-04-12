import { useState } from 'react'
import * as S from './styles'

export function HomePage() {
  const [count, setCount] = useState(0)

  return (
    <S.Page>
      <S.CenterSection>
        <S.Hero>
          <S.BaseDisc />
          <S.FrameworkBadge />
          <S.ViteBadge />
        </S.Hero>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/modules/home</code> and save to test <code>HMR</code>
          </p>
        </div>
        <S.CounterButton onClick={() => setCount((value) => value + 1)}>
          Count is {count}
        </S.CounterButton>
      </S.CenterSection>

      <S.Ticks />

      <S.NextSteps>
        <S.DocsCard>
          <S.SectionIcon role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </S.SectionIcon>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <S.LinksList>
            <li>
              <a href="https://vite.dev/" target="_blank">
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                Learn more
              </a>
            </li>
          </S.LinksList>
        </S.DocsCard>
        <S.SocialCard>
          <S.SectionIcon role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </S.SectionIcon>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <S.LinksList>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg className="button-icon" role="presentation" aria-hidden>
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg className="button-icon" role="presentation" aria-hidden>
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg className="button-icon" role="presentation" aria-hidden>
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg className="button-icon" role="presentation" aria-hidden>
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </S.LinksList>
        </S.SocialCard>
      </S.NextSteps>

      <S.Ticks />
      <S.Spacer />
    </S.Page>
  )
}
