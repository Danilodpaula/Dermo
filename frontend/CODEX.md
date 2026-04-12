# Estrutura do Projeto

## Estrutura base

```text
src/
│
├── app/                       → Configuração principal da aplicação
│   ├── providers/             → Providers globais (Theme, AppContext, etc.)
│   ├── routes/                → Definição de rotas da aplicação
│   ├── router/                → Configuração do React Router
│   └── index.ts               → Exportações públicas da camada app
│
├── shared/                    → Tudo que é compartilhado entre módulos
│   ├── components/
│   │   ├── layout/            → Navbar/, Footer/, Sidebar/ (index.tsx + styles.ts)
│   │   └── ui/                → Componentes genéricos (Button, Modal, Input, etc.)
│   ├── hooks/                 → useI18n, useMediaQuery, useDebounce
│   ├── contexts/              → AppContext, ThemeContext
│   ├── styles/                → theme.ts, GlobalStyles.ts
│   ├── models/                → Types globais (Theme, Lang, etc.)
│   ├── utils/                 → Helpers compartilhados
│   ├── services/              → Clients e serviços globais (api, storage, etc.)
│   └── constants/             → Valores fixos (breakpoints, storage keys)
│
├── modules/                   → Uma pasta por feature
│   └── <feature>/
│       ├── components/        → Componentes exclusivos do módulo
│       │   └── Component/
│       │       ├── index.tsx  → Template puro (só JSX declarativo)
│       │       └── styles.ts  → Styled components
│       ├── hooks/             → Lógica do módulo
│       ├── models/            → Types e interfaces do módulo
│       ├── services/          → Requests e regras externas do módulo
│       ├── utils/             → Helpers específicos
│       ├── pages/             → Páginas do módulo, quando fizer sentido
│       └── index.ts           → Barrel file (exporta só o público)
│
├── data/                      → Dados estáticos (i18n/, projects, stack)
├── assets/                    → SVGs, imagens e ícones importáveis
├── main.tsx                   → Entrada da aplicação
└── vite-env.d.ts              → Tipagens do Vite
```

## Organização de componentes

### Regra de separação: `index.tsx` + `styles.ts`

Todo componente que possa ser separado deve viver em sua própria pasta:

```text
ComponentName/
├── index.tsx     → Template puro — só JSX, sem lógica
└── styles.ts     → Styled components
```

### Regra de lógica: componente limpo, hook gordo

O `index.tsx` deve ser declarativo — um template que consome dados de hooks.

Toda lógica de estado, efeitos, handlers e transformações deve ficar em hooks
dentro do módulo (`hooks/useFeature.ts`), e o componente só consome.

Não precisa ser radical — lógica trivial pode ficar inline.

A regra é: se a lógica começou a crescer, extrai pro hook.

## Regra de páginas

Páginas devem montar a estrutura da tela e conectar hooks, componentes e dados
do módulo.

Elas não devem concentrar regra de negócio complexa.

### Exemplo

```text
modules/dashboard/
├── components/
├── hooks/
├── pages/
│   └── DashboardPage/
│       ├── index.tsx
│       └── styles.ts
├── services/
├── models/
└── index.ts
```

## Barrel files

Cada módulo exporta só o que é público via `index.ts`:

```ts
// modules/experience/index.ts
export { ExperiencePage } from './pages/ExperiencePage'
export { ExperienceCard } from './components/ExperienceCard'
```

## Imports com alias

```ts
import { ExperiencePage } from '@modules/experience'
import { useI18n } from '@shared/hooks/useI18n'
import { AppRoutes } from '@app/routes'
```

## Convenções de nomes

| Tipo | Convenção | Exemplo |
|---|---|---|
| Componentes | PascalCase | `ExperienceCard/` |
| Páginas | PascalCase + `Page` | `ExperiencePage/` |
| Hooks | camelCase com `use` | `useExperience.ts` |
| Utils | camelCase | `formatDate.ts` |
| Types/Models | PascalCase com sufixo | `experience.types.ts` |
| Styled components | importar como `S` | `import * as S from './styles'` |
| Constantes | UPPER_SNAKE_CASE | `ANIMATION_DURATION` |
| Services | camelCase com sufixo | `experience.service.ts` |

## Limites de código

| Regra | Valor |
|---|---|
| Max caracteres por linha | `100` |
| Arquivo merece atenção | `200+ linhas` |
| Arquivo precisa modularizar | `300+ linhas` |

## Convenções de código

- Stack base: React + TypeScript + Vite
- Path aliases: `@/*`, `@app/*`, `@shared/*`, `@modules/*`
- Componentes sempre tipados com clareza
- Evitar lógica de negócio dentro de JSX
- Priorizar composição ao invés de componentes gigantes
- Temas: `dark | light`
- Tokens de design em `shared/styles/theme.ts` com spacing base `4px`
- Breakpoints: `sm(640) md(768) lg(1024) xl(1280) 2xl(1536)`
- Estado global via React Context quando realmente global
- Estado local ou de feature deve permanecer no módulo
- Persistência simples via `localStorage`, mas isso vai escalar com base em outras coisa do projeto futuramente
- Requests HTTP centralizados em `shared/services/api.ts`
- Comentários só quando o "porquê" não é óbvio pelo código
- Uso do zustand pra facilitar manipulacoes de temas, tradução, uso do local storage e etc...

## Organização de rotas

A aplicação deve manter as rotas centralizadas na camada `app/`, evitando
espalhar definição de rotas pelos módulos.

### Exemplo

```text
app/
├── router/
│   └── index.tsx
└── routes/
    └── index.ts
```

### Exemplo de responsabilidade

- `app/router` → configuração do React Router
- `app/routes` → mapa e organização das rotas
- `modules/*/pages` → telas usadas nas rotas

## Organização de serviços

### Shared services

Tudo que for infraestrutura ou reutilizável entre features fica em
`shared/services`:

- cliente HTTP
- interceptors
- storage
- helpers de autenticação
- integração com APIs comuns

### Services do módulo

Tudo que for específico da feature fica em `modules/<feature>/services`.

### Exemplo

```text
modules/profile/services/profile.service.ts
modules/dashboard/services/dashboard.service.ts
```

## Escalabilidade

A estrutura deve favorecer:

- crescimento por feature, não por tipo solto
- isolamento de responsabilidades
- reuso real de código compartilhado
- facilidade para manutenção e onboarding
- modularização progressiva sem refatoração drástica

A ideia é que um módulo possa crescer de forma independente sem poluir o resto
da aplicação.

## Comandos

```bash
npm run dev     # Servidor de desenvolvimento
npm run build   # Build de produção
npm run preview # Preview da build
npm run lint    # Linting
```

## Convenções de commit

Ver `spec.md` para o padrão completo de mensagens de commit.

## Regras para o Codex

- Responder em português (PT-BR) por padrão
- Git (commits, branches) sempre em inglês
- Manter styled-components — não introduzir Tailwind ou CSS Modules
- Respeitar o sistema de temas existente (CSS vars + tokens)
- Novos textos visíveis devem ter tradução em `data/i18n/pt.ts` e `en.ts`
- Animações seguem padrões Framer Motion (`fadeUp`, `fadeIn`, `stagger`)
- Não adicionar dependências sem necessidade clara
- Sempre separar componentes em `index.tsx` + `styles.ts`
- Lógica nos hooks do módulo, componentes declarativos
- Respeitar limite de `100` chars por linha
- Arquivos acima de `200` linhas devem ser avaliados para modularização
- Priorizar organização por feature
- Evitar arquivos utilitários genéricos demais sem contexto claro
- Sempre pensar em legibilidade, escalabilidade e manutenção
