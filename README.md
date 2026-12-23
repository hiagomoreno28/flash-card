# Flashcards

App de flashcards com repetição espaçada para celular e tablet. Instala pelo navegador e funciona sem internet.

- **Hoje**: cartões que vencem no dia, baralhos e revisões dos próximos 7 dias.
- **Estatísticas**: acertos e respostas por período, sequência de dias, domínio dos cartões, acertos por baralho e os cartões mais errados.
- **Estudo**: Errei, Difícil, Bom ou Fácil. Cada botão mostra quando o cartão volta. Dá para desfazer.
- **Treinar tudo**: repassa um baralho inteiro com as mesmas quatro notas; antes da data, só contam os dias que já se passaram.
- **Exportar**: gera um `.txt` com cartões, erros e datas, para mandar ao Claude, guardar ou levar a outro aparelho.
- **Importar**: lê o arquivo que o Claude devolve, o de outro aparelho, a exportação em texto do Anki ou texto colado.

## Instalar

**App Android (APK):** [baixar flashcards.apk](https://github.com/hiagomoreno28/flash-card/raw/main/flashcards.apk). Android 8 ou mais novo. O app não pede permissão de internet.

**Pelo navegador:** Abra o endereço do app no aparelho. No Android, com Chrome: menu, **Instalar app**. No iPhone, com Safari: **Compartilhar**, **Adicionar à Tela de Início**.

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

## Montar o APK

`android/montar.sh` gera o APK sem assinatura. Um push na branch `android` monta, testa no emulador e deixa o resultado na branch `android-saida`. A assinatura é feita fora do repositório. Suba o número em `android/versao.txt` a cada versão.

## Testes

`node teste.js` (precisa do Playwright com Chromium).

As fontes Geist e Geist Mono estão sob a licença SIL OFL, em `geist-LICENSE.txt`.
