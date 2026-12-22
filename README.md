# Flashcards

App de flashcards com repetição espaçada para celular e tablet. Instala pelo navegador e funciona sem internet.

- **Hoje**: cartões que vencem no dia, baralhos e revisões dos próximos 7 dias.
- **Estatísticas**: acertos e respostas por período, sequência de dias, domínio dos cartões, acertos por baralho e os cartões mais errados.
- **Estudo**: Errei, Difícil, Bom ou Fácil. Cada botão mostra quando o cartão volta. Dá para desfazer.
- **Treino livre**: repassa um baralho inteiro sem mudar as datas.
- **Exportar**: gera um `.txt` com cartões, erros e datas, para mandar ao Claude, guardar ou levar a outro aparelho.
- **Importar**: lê o arquivo que o Claude devolve, o de outro aparelho, a exportação em texto do Anki ou texto colado.

## Instalar

Abra o endereço do app no aparelho. No Android, com Chrome: menu, **Instalar app**. No iPhone, com Safari: **Compartilhar**, **Adicionar à Tela de Início**.

## Onde ficam os dados

Só no aparelho. Nada é enviado a servidor nem a este repositório. Limpar os dados do navegador apaga os cartões, então exporte de vez em quando.

Para juntar celular e tablet, exporte em um e importe no outro. Em cada cartão vale a resposta mais recente.

## Formato do arquivo

```json
{"cartoes":[{"baralho":"Direito Administrativo","topico":"Princípios","pergunta":"...","resposta":"..."}]}
```

Com `id`, o cartão existente é atualizado. Sem `id`, entra como novo, e os repetidos ficam de fora.

Também aceita texto simples:

```
# Cartões - Nome do baralho - Tópico

Pergunta
?
Resposta
```

ou `Pergunta :: Resposta`, uma por linha.

## Testes

`node teste.js` (precisa do Playwright com Chromium).

As fontes Geist e Geist Mono estão sob a licença SIL OFL, em `geist-LICENSE.txt`.
