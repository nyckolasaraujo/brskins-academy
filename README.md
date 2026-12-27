

## Como rodar com Docker

Sobe a API (.NET 10) e o banco PostgreSQL com um único comando. Não precisa instalar .NET nem PostgreSQL.

### Pré-requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado **e aberto**
- Git

### Passo a passo
```bash
git clone https://github.com/nyckolasaraujo/brskins-academy.git
cd brskins-academy
docker compose up --build -d
```
A primeira execução demora alguns minutos (baixa as imagens e compila a API).

### Como testar
Abra http://localhost:8080/api/items no navegador. Deve responder `[]` (lista vazia) com status 200.
Também dá para usar o arquivo `Academy.Api/Academy.Api.docker.http` no VS Code (extensão REST Client).

### Portas
| Serviço | Endereço na sua máquina |
|---|---|
| API | http://localhost:8080 |
| PostgreSQL | localhost:**5433** (usuário `postgres`, senha `postgres`, banco `academy_api`) |

### Comandos úteis
| Comando | O que faz |
|---|---|
| `docker compose ps` | Mostra os containers e o status |
| `docker compose logs api` | Mostra os logs da API |
| `docker compose down` | Para tudo (os dados **continuam** no volume) |
| `docker compose down -v` | Para tudo **e apaga o banco** |

### Problemas comuns
- **`docker: command not found` / erro de conexão com o Docker**: o Docker Desktop não está aberto.
- **Porta 8080 ou 5433 em uso**: outro programa está usando a porta. Pare esse programa ou mude a porta no `docker-compose.yml`.
