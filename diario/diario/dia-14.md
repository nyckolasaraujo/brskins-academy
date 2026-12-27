Data: 27/12/2026

 Dia 14 (Etapa 13): worker com fila e retry

## O que eu fiz
- Criei um worker em Node.js/TypeScript que processa uma fila de 10 ofertas, uma por vez.
- Implementei retry com limite: no máximo 3 tentativas (1 + 2 retries).
- Adicionei backoff: 500ms antes da 2ª tentativa e 1000ms antes da 3ª.
- Fiz a parada limpa com Ctrl+C: termina a oferta atual, mostra o resumo e sai.
- Erros que resolvi: uma chave `}` faltando no `while` e o `tsconfig.json` sem os tipos do Node.

## Exercício 4: e se o processo caísse no meio do sendTradeOffer?

A Steam poderia ter recebido a oferta sem o worker registrar o envio. Ao reiniciar, ele
enviaria de novo, e o cliente poderia receber duas trocas. Como a fila está só na memória,
ela também se perderia na queda.

Para evitar, eu guardaria a fila e o status no banco, com um identificador único por oferta.
Antes de enviar, marcaria como "enviando". Ao reiniciar, para cada oferta nesse estado,
consultaria a Steam para saber se ela já existe antes de reenviar. Isso é idempotência:
processar duas vezes tem o mesmo efeito que processar uma.

## Checkpoint
**1. Por que uma oferta por vez? E se fossem 5 em paralelo?**


Porque o `await` dentro do `while` espera uma terminar antes de começar a próxima. É mais
simples, previsível e não sobrecarrega a Steam. Com 5 em paralelo seria até 5 vezes mais
rápido, mas eu teria que cuidar do limite de requisições, da ordem e de duas ofertas
usando a mesma skin ao mesmo tempo.

**2. O que `await delay(300)` faz com o event loop? O programa trava?**


Não trava. O `await` pausa só a função `run` e libera o event loop para outras coisas.
Quando o tempo acaba, a função continua. Vi isso no teste: o Ctrl+C foi atendido enquanto
o worker esperava a oferta 6.

**3. Por que existe limite de retries? Quando retry não ajuda?**


Sem limite, uma oferta que sempre falha ficaria em loop infinito, gastando recursos e
sobrecarregando a Steam. Retry só ajuda em erro temporário, como queda de rede. Não ajuda
em erro permanente, como skin já vendida, trade link inválido ou credencial errada. 