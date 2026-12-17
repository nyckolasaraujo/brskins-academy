dia 17/12/2026

Etapa - 12 -- Docker: empacotar a API e o banco (dia 13)

Empacotei a Academy.Api com um Dockerfile de duas etapas (sdk e aspnet) e criei um docker-compose.yml com a API e o PostgreSQL 16.


Ajustei o Dockerfile para 10.0, porque o projeto usa net10.0, e não a versão 11 do SDK instalado na minha máquina.


No compose, troquei a variável para ConnectionStrings__DefaultConnection, que é o nome que a API realmente lê.


Adicionei o Migrate() no Program.cs para a API criar as tabelas sozinha quando sobe.
A API caiu com "Connection refused" porque subiu antes do banco ficar pronto. Resolvi com um healthcheck (pg_isready) e depends_on: service_healthy.


Testei o volume: depois do down os 2 itens continuaram, e depois do down -v o banco voltou vazio (0 itens).
Escrevi a seção "Como rodar com Docker" no README e validei com um clone limpo em outra pasta, que subiu do zero e respondeu 200.


Aprendi a conferir versões e nomes reais antes de copiar o material, e a ler os logs (docker compose logs api) antes de tentar adivinhar o erro.

Checkpoint -- 

1. Qual a diferença entre imagem e container? E entre docker compose down w down -v?

A imagem é o pacote pronto e parado: a aplicação mais tudo o que ela precisa para rodar, construída a partir do Dockerfile. O container é uma imagem em execução. Funciona como a relação entre receita e bolo, ou entre um arquivo .exe e o programa aberto. Da mesma imagem dá para criar vários containers.

O down remove os containers e a rede, mas mantém o volume, que é onde o Postgres guarda os dados. Por isso os 2 itens continuaram no meu teste. O down -v remove também o volume, então o banco é apagado e volta vazio, como no teste que deu 0 itens. Os dados não moram dentro do container, e sim no volume.

2. Porque dentro do compose a connection string usa Host=db e não localhost?

Cada container é como um computador separado. Dentro do container da API, localhost aponta para o próprio container da API, onde não existe banco. O compose cria uma rede entre os serviços, e nela cada container é encontrado pelo nome do serviço: db. Nos logs dava para ver isso, com db resolvido para o IP 172.18.0.2. Já eu, de fora dos containers, no Windows, acesso o banco por localhost:5433, que é a porta publicada no mapeamento "5433:5432".

3. Onde você olharia primeiro se a API não subisse dentro do container?

Nos logs da API, com docker compose logs api, e no status com docker compose ps. Foi assim que eu descobri o problema real: o código 139 sozinho não explicava nada, mas o log mostrava Connection refused na linha do Migrate(), ou seja, a API tinha tentado conectar antes de o banco ficar pronto.

4. Por que o Dockerfile tem duas etapas ( sdk e aspnet)?

A imagem sdk é grande e tem tudo para compilar o código (compilador, ferramentas de build). Mas para rodar a API só é preciso o runtime, que vem na imagem aspnet, bem menor. A primeira etapa compila e publica; a segunda copia só o resultado (COPY --from=build). A imagem final fica menor, sobe mais rápido e é mais segura, porque não leva o código-fonte nem as ferramentas de compilação. Isso se chama multi-stage build.

