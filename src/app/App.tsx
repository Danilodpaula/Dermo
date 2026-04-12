import { GlobalStyles } from '@shared/styles/GlobalStyles'
import { AppProviders } from './providers/AppProviders'
import { AppRouter } from './router'

export function App() {
  return (
    <AppProviders>
      <GlobalStyles />
      <AppRouter />
    </AppProviders>
  )
}
