# TRAMA — Relatório de implementação e validação

## Atualização de 01/12/2026: front-end atual

Em 30/11/2026 o front-end foi trocado pelo protótipo da TRAMA em React 19 com TanStack Router, com contas e dados no navegador (`frontend/src/api/client.js`). A ligação com a API é a próxima etapa e troca só esse arquivo; a API, o banco e o contrato OpenAPI continuam como descritos abaixo e no [README do back-end](../../backend/README.md). O funcionamento das telas está no [Manual do usuário](../usuario/guia-instalacao-uso-26514.md#parte-b--manual-do-usuário).

Correções de 01/12/2026: dados de demonstração relativos à data atual (seis meses até o mês corrente, refeitos quando o mês vira, com peças em alta e em queda em todos os meses do seletor); a mesma ordem de vendas e as mesmas regras de "mais vendido", crescimento, estoque abaixo do mínimo e produção atrasada em todas as telas; assistente comparando com o mês anterior; importação de planilha no formato brasileiro com validação de data e quantidade; navegação de Comparar e Simular de volta para Indicadores.

### Testes executados em 01/12/2026

| Verificação | Resultado |
|---|---|
| `npm run lint` (oxlint) | Sem avisos e sem erros |
| `npm run typecheck` | Sem erros |
| `npm test` (Vitest) | Todos os testes passam, incluindo os de consistência entre telas, dados da demonstração, estoque e produção |
| `npm run build` | Concluído |
| Navegador (Playwright) | Todas as telas da demonstração abertas sem erro no console; perfis Administrador, Responsável por setor e Funcionário; conta criada do zero com telas vazias; cadastro de venda aparecendo no topo; importação de CSV; troca de mês com dados guardados de uma versão anterior |
| Back-end `mvn verify` | Concluído; os testes que usam Testcontainers rodam no CI, que tem Docker |
| CI do GitHub | Os sete checks obrigatórios da `main` passam (back, front, banco, CodeQL e imagens Docker) |

## Versão de 09/11/2026 (histórico)

O conteúdo a seguir descreve a versão anterior do front, ligada à API, e fica como registro.

### Implementado nesta versão

| Área | Alterações | Situação do código |
|---|---|---|
| Autenticação | Cadastro público de confecção/usuário, login, consulta de sessão, perfil e logout | Implementado |
| Segurança de sessão | BCrypt, JWT HS256 em cookie HttpOnly, CSRF double-submit e CORS com origens explícitas | Implementado; exige configuração correta por ambiente |
| Administração | Provisionamento de ADMIN por variáveis do servidor; endpoint e formulário para cadastro de funcionários vinculados a confecção | Implementado |
| Autorização | Rotas protegidas; operações de confecção/categoria administrativas; vendas e indicadores limitados à confecção autenticada | Implementado no código; testes precisam ser executados |
| Indicadores | Front consulta `/api/indicadores`, série mensal e agregados; modo demonstração identifica dados fictícios | Implementado |
| MySQL | Perfil `dev` para MySQL 8, schema de referência e migração aditiva documentados; `ddl-auto=validate` | Preparado; precisa aplicar schema/migração em banco de destino |
| Documentação | README raiz, README do front/back, `.env.example`, Docker Compose e comandos Git | Criados |

### Testes e verificações nesta sessão

| Verificação | Resultado | Observação |
|---|---|---|
| Inspeção das estruturas e contratos | Realizada | Front-end, back-end e pacote de integração revisados |
| Conferência dos endpoints de indicadores | Realizada por leitura do código | Contrato `inicio`, `fim`, `indicadores` e `faturamentoMensal` conferido |
| Node.js | Não conforme | Ambiente tem Node 22.16.0; projeto exige >=22.22.0 |
| `npm ci` | Não concluído | Execução excedeu 120 segundos; houve avisos de engine e o processo expirou |
| Typecheck React | Não executado | Dependências não foram instaladas por completo |
| Lint React | Não executado | Dependências não foram instaladas por completo |
| Build React | Não executado | Dependências não foram instaladas por completo |
| Maven | Não disponível | `mvn` não está instalado; o wrapper pode baixar Maven na máquina da equipe, mas isso depende de rede |
| Testes Spring Boot | Não executados | Foram atualizados/adicionados testes de integração, mas não foi possível executá-los nesta sessão |
| MySQL real | Não executado | Não havia instância MySQL disponível |
| Teste de navegador / console | Não executado | Exige iniciar os dois servidores e navegador com ambiente configurado |
| Integridade dos ZIPs | Aprovada | Os três ZIPs foram reabertos com sucesso e passaram em `testzip()` |

**Não considere builds ou testes de integração aprovados.** O código foi alterado, mas a execução final precisa ser feita com Node 22.22+, Java 21, Maven e MySQL disponíveis.

### Limitações funcionais conhecidas

1. Vendas diárias, estoque, produção, financeiro, clientes/fornecedores e demais registros operacionais do front-end continuam armazenados no navegador. A autenticação e os indicadores usam o back-end, mas esses módulos ainda não têm persistência sincronizada na API.
2. O back-end registra lançamentos mensais agregados por confecção/categoria/mês; não há contrato para converter automaticamente cada venda diária local em lançamento mensal. A conversão automática poderia duplicar ou distorcer valores.
3. Os usuários cadastrados como funcionários recebem o perfil `CONFECCAO`, com o mesmo escopo da confecção. Não há ainda matriz de permissões por módulo ou cargo.
4. Logout remove os cookies no navegador. Como o JWT é stateless, um token que tenha sido copiado continua válido até expirar (padrão 12 horas); não existe blacklist/revogação imediata.
5. Não foram implementados fluxo de recuperação de senha, verificação de e-mail ou bloqueio/rate limit de tentativas de login.
6. O cadastro valida formato e tamanho de CNPJ, mas não executa validação matemática dos dígitos verificadores.
7. O perfil MySQL usa `ddl-auto=validate`; a equipe deve criar o schema e aplicar a migração documentada antes de iniciar o back-end.

### Configuração necessária antes de executar

- Node.js 22.22 ou superior.
- Java 21 e Maven 3.9+ (ou executar `mvnw.cmd` / `./mvnw` com acesso à rede para baixar Maven).
- MySQL 8 e schema inicial/migração aplicados.
- `TRAMA_JWT_SECRET` gerado com `openssl rand -base64 32`.
- `TRAMA_ADMIN_EMAIL` e `TRAMA_ADMIN_PASSWORD` definidos no ambiente do servidor. Senha de pelo menos 12 caracteres.
- `TRAMA_CORS_ALLOWED_ORIGINS=http://localhost:3000` para desenvolvimento local.
- `VITE_API_URL=http://localhost:8080` em `Frontend/apps/web/.env`.

### Próximo passo recomendado

Executar os comandos da seção “Testes” do README raiz em uma máquina com as versões necessárias. Corrigir qualquer falha real e anexar o log da execução. Só depois aprovar merge/push para `dev`.
