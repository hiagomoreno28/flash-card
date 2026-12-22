# Flashcards de estudo

App de flashcards com repetição espaçada, para celular e tablet. Um único arquivo, `index.html`, sem instalação nem etapa de build.

- **Hoje**: cartões que vencem no dia, baralhos e revisões dos próximos 7 dias.
- **Estudo**: Errei, Difícil, Bom ou Fácil. Cada botão mostra quando o cartão volta. Dá para desfazer.
- **Treino livre**: repassa um baralho inteiro sem mudar as datas.
- **Adicionar**: um cartão por vez, texto colado, arquivo `.md`/`.txt` ou exportação em texto do Anki.

## Onde ficam os dados

Os cartões e o progresso não ficam neste repositório.

- Publicado como página no Claude, usa o banco da própria página e sincroniza entre os aparelhos.
- Aberto em qualquer outro lugar, guarda tudo no navegador daquele aparelho, sem sincronizar.

## Formato para colar cartões

```
# Cartões - Nome do baralho - Tópico

Pergunta
?
Resposta
```

Também aceita `Pergunta :: Resposta`, uma por linha.

## Testes

`node teste.js` (precisa do Playwright com Chromium).
