# Dicionário do jogo

O jogo usa duas listas diferentes:

- `accepted.txt`: palavras que podem ser usadas como tentativa;
- `answers.txt`: subconjunto de palavras comuns que podem ser sorteadas como resposta.

As listas são geradas do corpus brasileiro [`fserb/pt-br`](https://github.com/fserb/pt-br),
fixado no commit `93ba2a6f3b2f85262fba72df09d448c6bb2fa50a`. A fonte é distribuída sob a
licença MIT reproduzida em `LICENSE.pt-br.txt`.

As respostas são selecionadas usando a frequência ICF da fonte e removendo palavras negativas,
nomes geográficos próprios, nomes pessoais, marcas e estrangeirismos conhecidos. Municípios não
são usados como fonte de respostas. Uma coincidência entre um município e uma palavra comum, como
`Feliz` ou `Saúde`, não elimina a palavra comum.

## Atualização

```sh
npm run dictionary:generate
npm run dictionary:validate
```

Para impedir que uma palavra seja sorteada como resposta, inclua-a em
`answer-exclusions.txt` e gere as listas novamente. Uma palavra excluída das respostas continua
aceita como tentativa quando existir no léxico.

Palavras familiares que precisam permanecer no conjunto de respostas, mesmo quando sua frequência
no corpus for menor, ficam em `answer-inclusions.txt`.

Palavras adicionais que devem ser aceitas somente como tentativa ficam em
`accepted-inclusions.txt`.
