# Commit Convention

Based on [Conventional Commits](https://www.conventionalcommits.org/).

## Format

```
<type>(optional scope): short description

optional body (explains the "why")

optional footer (breaking changes, refs)
```

## Types

| Type       | When to use                                    |
| ---------- | ---------------------------------------------- |
| `feat`     | New user-facing feature                        |
| `fix`      | Bug fix                                        |
| `style`    | Visual/CSS changes with no logic change        |
| `refactor` | Code refactor without behavior change          |
| `chore`    | Maintenance tasks, configs, dependencies       |
| `docs`     | Documentation                                  |
| `test`     | Adding or fixing tests                         |
| `perf`     | Performance improvement                        |
| `ci`       | CI/CD changes                                  |
| `build`    | Build system or external dependency changes    |

## Suggested scopes

| Scope        | Area                                    |
| ------------ | --------------------------------------- |
| `hero`       | Hero section                            |
| `about`      | About section                           |
| `stack`      | Stack section                           |
| `projects`   | Projects section                        |
| `experience` | Experience section                      |
| `contact`    | Contact section                         |
| `navbar`     | Navbar                                  |
| `footer`     | Footer                                  |
| `theme`      | Theme system (tokens, CSS vars)         |
| `i18n`       | Translations and internationalization   |
| `a11y`       | Accessibility                           |
| `animation`  | Framer Motion and animations            |
| `seo`        | Metadata, Open Graph, performance       |
| `deps`       | Project dependencies                    |

## Branch naming

```
<type>/<short-description-in-english>
```

Examples: `feat/typing-animation`, `fix/theme-contrast`, `chore/update-deps`

## Rules

1. **Description in English**, lowercase, no period at the end
2. Subject line max **72 characters**
3. Use imperative mood: "add filter" not "added filter"
4. Body separated by blank line — explains the **why**, not the **what**
5. Breaking changes must include `BREAKING CHANGE:` in the footer

## Examples

```
feat(hero): add typing animation to title

chore(deps): update framer-motion to v12

fix(theme): fix contrast in fun/light mode

style(navbar): adjust link spacing on mobile

refactor(i18n): extract duplicated keys to common namespace

docs: create CODEX.md and commit spec
```
