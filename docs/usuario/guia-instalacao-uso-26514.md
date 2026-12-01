# Guia de Instalação e Manual do Usuário — TRAMA (ISO/IEC/IEEE 26514)

| Campo | Informação |
|---|---|
| Versão | 1.2 — 01/12/2026 (manual do front atual); 1.1 — 26/11/2026 (instalação pelo repositório único TRAMA); 1.0 — 09/11/2026 |
| Público | Parte A: quem vai instalar e rodar (equipe, professores, banca). Parte B: quem vai usar a plataforma (donos de confecção e equipe) |

---

## Parte A — Guia de instalação

### A.1 Pré-requisitos

| Ferramenta | Versão | Para quê |
|---|---|---|
| Git | qualquer recente | Baixar o repositório |
| Docker Desktop | 4.x | Subir banco, API e front juntos |
| JDK | 21 | Rodar a API sem Docker (opcional) |
| Node.js | 22.12 ou superior | Rodar o front sem Docker (opcional) |

Portas livres: **3307** (MySQL), **8080** (API), **3000** (Front-end).

### A.2 Baixar o código

```bash
git clone https://github.com/AstralCommits/TRAMA.git
cd TRAMA
```

### A.3 Subir tudo com Docker

```bash
docker compose up --build -d --wait
```

Na primeira vez o Docker baixa as imagens e compila a API e o front. A API cria a estrutura do banco pelas migrações do Flyway, e o serviço `seed` carrega os dados de exemplo e a massa de demonstração. Depois:

| Serviço | Endereço |
|---|---|
| Front-end | `http://localhost:3000` |
| API | `http://localhost:8080` (saúde em `/api/health`) |
| Documentação da API | `http://localhost:8080/swagger-ui.html` |

Para recomeçar do zero: `docker compose down -v` e `docker compose up -d`.

### A.4 Rodar a API sem Docker (opcional)

Com o banco no ar (`docker compose up -d banco`), na pasta `backend`:

Linux/macOS:

```bash
cd backend
export SPRING_PROFILES_ACTIVE=dev
export DB_URL="jdbc:mysql://localhost:3307/confeccoes?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Recife"
export DB_USERNAME=trama DB_PASSWORD=trama
export TRAMA_JWT_SECRET="troque-por-uma-frase-longa-de-32-caracteres-ou-mais"
./mvnw spring-boot:run
```

Windows (PowerShell):

```powershell
cd backend
$env:SPRING_PROFILES_ACTIVE="dev"
$env:DB_URL="jdbc:mysql://localhost:3307/confeccoes?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Recife"
$env:DB_USERNAME="trama"; $env:DB_PASSWORD="trama"
$env:TRAMA_JWT_SECRET="troque-por-uma-frase-longa-de-32-caracteres-ou-mais"
.\mvnw.cmd spring-boot:run
```

Sem o MySQL: omita as variáveis `DB_*` e use o perfil `local` (H2 em memória).

Conferir: `http://localhost:8080/api/health` → `{"status":"UP", ...}`.

### A.5 Rodar o front sem Docker (opcional)

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:3000`. Nesta versão o front guarda contas e dados no próprio navegador e não precisa da API para funcionar; a API e o banco são testados pelo Swagger (`http://localhost:8080/swagger-ui.html`) e pelos arquivos de exemplo em `backend/api-examples.http`.

### A.6 Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| API para com "Schema-validation" ou erro do Flyway | Banco criado antes do Flyway | `docker compose down -v && docker compose up -d` |
| `seed` para com "o seed não terminou" | Carga interrompida, ou cadastros feitos antes do seed | `docker compose down -v && docker compose up -d` (apaga os dados) |
| API: "Communications link failure" | Porta errada | Conferir `DB_URL` com porta **3307** |
| API responde 401 | Token ausente ou vencido | Fazer `POST /api/auth/login` de novo e enviar `Authorization: Bearer <token>` |
| Conta do front sumiu | Os dados do front ficam no navegador | Usar o mesmo navegador, fora da janela anônima, ou criar a conta de novo |
| `Port 3307 is already allocated` | Outro MySQL rodando | Parar o outro ou definir `MYSQL_PORT` antes do `docker compose up` |

---

## Parte B — Manual do usuário

Esta parte descreve o front-end desta versão. Contas e dados ficam no navegador de quem usa; a ligação com a API é a próxima etapa (ver [Descrição de arquitetura](../arquitetura/descricao-arquitetura-42010.md), COR-04).

### B.1 Entrar

Na página inicial, clique em **Entrar**. Há três caminhos:

| Caminho | O que acontece |
|---|---|
| **Demonstração** | Escolha um perfil e entre na Confecção Boa Trama, com seis meses de vendas de exemplo que sempre terminam no mês atual. |
| **Sou dono(a)** | **Criar conta da empresa** abre o cadastro em três passos (empresa com CNPJ válido, responsável e senha) e entra no painel vazio. **Já tenho conta** abre o login. |
| **Tenho um código** | Explica o código de acesso da equipe, que passa a valer com o servidor, e abre a demonstração no perfil Funcionário. |

Na demonstração, o seletor **Ver como** no topo troca o perfil a qualquer momento:

| Perfil | Pode |
|---|---|
| Administrador | Ver e alterar tudo |
| Responsável por setor | Alterar vendas, catálogo, estoque, clientes e produção; só ver indicadores, tendências, comparar e simular |
| Funcionário | Só ver início, vendas, catálogo, tendências, estoque, clientes e produção |

A tabela completa fica em **Empresa → Equipe e acesso**.

### B.2 Início

Mostra o faturamento, as peças e o ticket médio do mês, com a variação sobre o mês anterior, o **mais vendido** (a peça com mais peças vendidas no mês), o gráfico dos últimos 6 meses, as vendas por categoria, os alertas (estoque abaixo do mínimo e produção atrasada) e as últimas vendas, da mais recente para a mais antiga.

### B.3 Vendas

1. Escolha o mês no seletor (o atual e os dois anteriores).
2. **Cadastrar venda:** escolha a peça, a quantidade, a cidade, o canal, o valor e a data (até hoje). A venda aparece no topo da lista, com a foto da peça.
3. **Importar planilha:** envie um CSV com as colunas peça, quantidade, valor e data, por exemplo `Short Jeans Cintura Alta;3;89,90;05/11/2026`. A tela mostra cada linha antes de importar; linhas com peça fora do catálogo, quantidade fracionada ou data inválida ou futura não entram.

### B.4 Indicadores, Comparar e Simular

1. Em **Indicadores**, escolha o mês: os cards, a síntese, as categorias, as cidades, os canais e o ranking de produtos seguem o mês escolhido e comparam com o mês anterior.
2. **Comparar produtos** põe duas peças lado a lado (peças, faturamento, preço médio e variação no mês) e mostra a posição da confecção na região.
3. **Simular queda** mostra o faturamento do mês com uma queda de 0% a 80%: **faturamento simulado = faturamento do mês × (1 − queda ÷ 100)**. Exemplo: R$ 20.000 com 30% de queda → R$ 14.000. As simulações podem ser salvas.
4. Nas duas telas, a seta do topo volta para Indicadores.

### B.5 Tendências

- **Seu negócio:** compara o mês escolhido com o anterior e separa as peças **em alta** e **em queda**, com a variação e a evolução dos últimos 6 meses.
- **Mercado:** tendências de exemplo do Agreste (alta, estável e queda).

### B.6 Catálogo, Estoque, Clientes e fornecedores, Produção

| Tela | O que faz |
|---|---|
| Catálogo | Peças com foto, preço, tamanhos e etiquetas; filtros por categoria, etiqueta, tamanho e preço |
| Estoque | Quantidade, custo e mínimo de cada peça; **abaixo do mínimo** é quantidade menor que o mínimo |
| Clientes e fornecedores | Contatos com cidade, telefone e observações |
| Produção | Ordens em três colunas (a produzir, em produção, concluído); uma ordem fica **atrasada** depois do dia do prazo |

### B.7 Assistente e saída

O botão redondo no canto inferior abre o **assistente**, que responde com os dados da conta: vendas do mês, mais vendido, cidade que mais compra, categoria, estoque, o que cresceu ou caiu e o que produzir. Para sair, clique no seu nome no topo e em **Sair**.

### B.8 Privacidade

O TRAMA não guarda nome de entrevistados: só cidade, porte da confecção ou nome fictício de persona (LGPD).
