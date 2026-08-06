# 🎮 Termo Clone - Regras de Negócio e Funcionamento

## 🧠 1. Conceito geral
- Jogo de adivinhação de palavras inspirado no estilo Wordle/Termo
- O jogador pode jogar com **quantas palavras quiser**, em vez de ficar limitado a apenas uma palavra por partida
- Nesta primeira versão, haverá **somente o modo de uma palavra por rodada**
- O jogo terá dois modos de dificuldade:
  - **Modo fácil**
  - **Modo difícil**
- O jogo também terá **música ambiente**, com opção de:
  - habilitar
  - desabilitar

---

## 🎯 2. Regras principais

### 📌 Palavra alvo
- Palavra com 5 letras
- Deve existir no dicionário do jogo
- Pode ter letras repetidas
- Pode ter acentos, mas é recomendado definir uma regra única:
  - ou considerar acentos como equivalentes
  - ou exigir correspondência exata

### 📌 Quantidade de palavras
- O sistema deve permitir ao usuário definir ou selecionar **quantas palavras deseja jogar**
- Apesar disso, **por enquanto apenas a lógica de uma palavra precisa ser implementada**
- A arquitetura deve ser preparada para expansão futura

### 📌 Tentativas e vidas
- Cada tentativa consumida equivale a **1 vida**
- O jogador possui uma quantidade máxima de vidas por rodada
- Recomendação inicial:
  - **6 vidas**
  - ou uma configuração flexível por modo

### 📌 Entrada do usuário
- O jogador deve digitar uma palavra completa
- A palavra precisa existir no dicionário válido
- Não deve ser permitido enviar tentativa incompleta

---

## 🧩 3. Modos de jogo

## ✅ Modo fácil
- Possui sistema de vidas
- Cada tentativa gasta 1 vida
- **Não possui cronômetro**
- O jogador pode pensar sem limite de tempo
- Mantém a mesma lógica de validação das palavras

## 🔥 Modo difícil
- Possui sistema de vidas
- Cada tentativa gasta 1 vida
- **Possui cronômetro**
- O tempo pode funcionar de duas formas:
  - cronômetro da partida inteira
  - ou cronômetro por palavra/rodada

### Recomendação de negócio
Para a primeira implementação, o mais simples e consistente é:
- usar **cronômetro da partida**
- ao zerar o tempo:
  - o jogador perde
  - ou perde a palavra atual

### Regras do cronômetro
- O cronômetro só existe no modo difícil
- Deve iniciar quando a partida começar
- Pode ser pausado apenas se você quiser implementar telas de pausa
- Ao esgotar o tempo:
  - a partida termina automaticamente
  - o status muda para derrota

---

## 🎨 4. Feedback das letras

Após cada tentativa, cada letra recebe um estado visual.

| Cor | Significado |
|-----|------------|
| 🟩 | Letra correta na posição correta |
| 🟨 | Letra existe na palavra, mas está na posição errada |
| ⬛ | Letra não existe na palavra |

### ⚠️ Regra importante para letras repetidas
- O sistema não deve marcar mais ocorrências de uma letra do que a palavra secreta realmente possui
- Isso exige controle de frequência das letras restantes

Exemplo:
- Palavra alvo: `CASA`
- Tentativa: `SASS`

O sistema precisa:
- marcar primeiro os verdes
- depois controlar quantas letras restantes ainda podem virar amarelo

---

## ⚙️ 5. Fluxo do jogo

```text
iniciar_jogo():
    selecionar modo
    definir quantidade de palavras
    definir música ligada/desligada
    carregar palavra(s)
    definir vidas
    iniciar cronômetro se modo difícil

enquanto status == jogando:
    receber input
    validar palavra
    consumir 1 vida
    comparar tentativa com palavra alvo
    mostrar resultado

    se acertou:
        vitória da rodada / avançar

    se vidas == 0:
        derrota

    se cronômetro zerou:
        derrota
```

---

## 🧠 6. Regras de negócio detalhadas

## 6.1 Início da partida
Ao iniciar, o jogador deve poder:
- escolher o modo:
  - fácil
  - difícil
- escolher se quer música ambiente:
  - ligada
  - desligada
- definir quantidade de palavras da sessão futuramente

### Para agora
Na implementação inicial:
- quantidade de palavras = 1
- modos disponíveis = fácil e difícil
- música ambiente = opcional

---

## 6.2 Sistema de vidas
- Cada tentativa enviada consome exatamente **1 vida**
- Mesmo que a palavra esteja errada, a vida é gasta
- A vida só não deve ser gasta se:
  - a palavra estiver incompleta
  - a palavra não existir no dicionário
  - houver erro de validação antes do envio

### Regra prática
Somente tentativas válidas consomem vida.

---

## 6.3 Vitória
O jogador vence quando:
- acerta a palavra secreta antes de:
  - acabar as vidas
  - acabar o tempo no modo difícil

---

## 6.4 Derrota
O jogador perde quando:
- as vidas chegam a zero
- ou o cronômetro chega a zero no modo difícil

---

## 6.5 Música ambiente
O jogo terá uma trilha sonora ambiente opcional.

### Regras
- A música pode começar automaticamente ao iniciar a partida, se estiver habilitada
- O jogador pode habilitar ou desabilitar a música nas configurações ou no HUD
- O estado da música deve ser persistido localmente, se desejar melhor UX

### Comportamentos esperados
- música ligada:
  - áudio toca em loop
- música desligada:
  - áudio permanece pausado
- ao alternar:
  - o jogo deve responder imediatamente

---

## 🧮 7. Algoritmo de avaliação da palavra

### Passo 1
- Marcar verdes

### Passo 2
- Criar mapa de frequência das letras restantes da palavra alvo

### Passo 3
- Para letras ainda não marcadas:
  - amarelo se existir frequência disponível
  - cinza se não existir

### Código exemplo

```python
def avaliar_palavra(tentativa, alvo):
    resultado = [""] * len(alvo)
    freq = {}

    # 1. marca verdes
    for i in range(len(alvo)):
        if tentativa[i] == alvo[i]:
            resultado[i] = "green"
        else:
            freq[alvo[i]] = freq.get(alvo[i], 0) + 1

    # 2. marca amarelos/cinza
    for i in range(len(alvo)):
        if resultado[i] == "":
            if freq.get(tentativa[i], 0) > 0:
                resultado[i] = "yellow"
                freq[tentativa[i]] -= 1
            else:
                resultado[i] = "gray"

    return resultado
```

---

## 📅 8. Palavra do jogo

### Versão personalizada
Como você quer permitir quantas palavras quiser, você **não precisa ficar preso ao conceito de palavra do dia**.

Você pode usar duas abordagens:
- **modo diário**: uma palavra específica por data
- **modo livre**: palavras escolhidas aleatoriamente ou por sequência interna

### Para sua versão
O mais indicado é:
- usar seleção aleatória
- ou usar lista sequencial
- com possibilidade futura de múltiplas palavras na mesma sessão

---

## 📚 9. Dicionário
O dicionário é usado para:
- validar tentativas do usuário
- selecionar palavras secretas válidas

### Regras
- toda palavra jogável deve existir na lista principal
- toda tentativa válida deve existir na lista de aceitas
- você pode ter:
  - lista de palavras-resposta
  - lista maior de palavras aceitas

---

## 📊 10. Estado do jogo

```ts
type Difficulty = "easy" | "hard";
type GameStatus = "idle" | "playing" | "won" | "lost";

type AudioSettings = {
  enabled: boolean;
  volume: number;
};

type GameConfig = {
  difficulty: Difficulty;
  totalWords: number;
  maxLives: number;
  timerSeconds?: number;
  backgroundMusicEnabled: boolean;
};

type GameState = {
  secretWords: string[];
  currentWordIndex: number;
  attempts: string[];
  results: ("green" | "yellow" | "gray")[][];
  remainingLives: number;
  timeLeft?: number;
  status: GameStatus;
  config: GameConfig;
  audio: AudioSettings;
};
```

---

## ⏱️ 11. Regras do cronômetro

### Apenas no modo difícil
- O cronômetro deve existir somente quando `difficulty === "hard"`

### Comportamento sugerido
- inicia ao começar a partida
- decrementa a cada segundo
- ao chegar em 0:
  - status = `"lost"`

### Observação técnica
- o cronômetro deve continuar consistente mesmo com re-renderização
- ideal usar:
  - `setInterval`
  - controle centralizado no estado
  - limpeza correta ao finalizar a partida

---

## 📤 12. Compartilhamento
Se quiser implementar compartilhamento depois, você pode gerar algo como:

```text
Modo: Difícil
Vidas restantes: 2
🟨⬛⬛⬛⬛
⬛🟨🟩⬛⬛
🟩🟩🟩🟩🟩
```

---

## 🎮 13. Escopo atual e futuro

## Escopo atual
- modo fácil
- modo difícil
- 1 palavra por partida
- vidas por tentativa
- cronômetro apenas no difícil
- música ambiente com toggle on/off

## Escopo futuro
- várias palavras na mesma sessão
- progressão entre palavras
- ranking
- modo diário
- múltiplos tamanhos de palavras
- efeitos sonoros além da música ambiente

---

## 🧱 14. UX esperada

- Não permitir tentativa incompleta
- Não permitir palavra inválida
- Exibir quantidade de vidas restantes
- Exibir cronômetro apenas no modo difícil
- Exibir botão de ligar/desligar música
- Teclado virtual colorido
- Feedback visual das letras
- Tela final de vitória/derrota
- Persistência opcional de:
  - configuração de música
  - dificuldade selecionada
  - progresso da partida

---

## ⚠️ 15. Edge cases importantes

- letras repetidas
- palavra com acento
- tentativa inválida não pode consumir vida
- cronômetro não deve existir no modo fácil
- trocar música durante a partida deve funcionar sem reiniciar o jogo
- ao zerar vidas, impedir novas tentativas
- ao zerar tempo, impedir novas tentativas
- se futuramente houver várias palavras:
  - decidir se vidas são globais ou por palavra
  - decidir se tempo é global ou por palavra

---

## 🚀 16. Arquitetura sugerida

```text
src/
  game/
    engine/
      evaluateWord.ts
      gameRules.ts
      timer.ts
      lives.ts
    data/
      validWords.ts
      answerWords.ts
    types/
      game.types.ts
  hooks/
    useGame.ts
    useTimer.ts
    useAudio.ts
  components/
    Board/
    Keyboard/
    Header/
    LivesDisplay/
    TimerDisplay/
    MusicToggle/
    ModeSelector/
```

---

## ✅ 17. Resumo objetivo das regras de negócio

- O jogo terá modo fácil e difícil
- Cada tentativa válida consome 1 vida
- O modo fácil não terá cronômetro
- O modo difícil terá cronômetro
- O jogador poderá ligar ou desligar a música ambiente
- O sistema será preparado para suportar quantas palavras quiser
- Nesta primeira versão, apenas o modo de uma palavra será implementado
- O jogador vence se acertar antes de perder todas as vidas ou antes do tempo acabar
- O jogador perde se as vidas acabarem ou se o cronômetro zerar no modo difícil

## ✅ 17. IMPORTANTE

APENAS PALAVRAS DE TAMANHO 5