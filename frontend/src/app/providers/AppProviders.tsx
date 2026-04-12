import type { ReactNode } from 'react'
import { ThemeProvider } from 'styled-components'
import { theme } from '@shared/styles/theme'

type AppProvidersProps = {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>
}
