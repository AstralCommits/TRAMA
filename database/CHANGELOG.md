# Changelog

Todas as mudanças relevantes do projeto ficam registradas aqui.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto usa [Versionamento Semântico](https://semver.org/lang/pt-BR/) (`MAJOR.MINOR.PATCH`). Enquanto a versão for `0.x`, o banco ainda está em desenvolvimento e a estrutura das tabelas pode mudar entre versões MINOR.

Cada versão tem uma tag anotada no Git (`git tag -l -n9` lista todas).

## [Não lançado]

## [1.0.0] - 2026-11-28

Primeira versão homologada do banco de dados (Code Freeze, RELEASE-DB-01).

### Adicionado
- Flyway controla a estrutura do MySQL: as migrações `V1` a `V7` em `backend/src/main/resources/db/migration` são a fonte oficial, e `schema.sql` e `banco_completo.sql` são gerados a partir delas por `scripts/gerar_schema.py`.
- `MigracoesMySqlTest`, que aplica as migrações num MySQL 8 real (Testcontainers) e confere as entidades e os triggers.
- **DB-04:** view `vw_vendas_polo_regional` (faturamento, volume e lançamentos por município), índice `idx_confeccao_cidade` e teste de desempenho.
- **DB-07 (#67):** `scripts/backup_database.sh` gera o dump lógico com `mysqldump` (transação única, rotinas, triggers e eventos), compactado em `backups/confeccoes_AAAAMMDD_HHMMSS.sql.gz`, validado antes de ser salvo e com expurgo dos backups de mais de 7 dias. `scripts/restore_test.sh` restaura o dump num banco temporário, confere tabelas, views, rotinas e triggers e apaga o banco ao final. Inclui `backup.env.example`, `.gitattributes` e o procedimento de recuperação no `README.md`.
- **DEMO-DB-01:** massa de dados fictícia do polo têxtil para o ProjetAÍ e `teste_demonstracao_projetai.sql` com 12 casos.
- Auditoria do histórico de lançamentos (#25): view `vw_historico_lancamento` e procedures `relatorio_historico_periodo`, `relatorio_alteracoes_por_usuario` e `relatorio_alteracoes_por_confeccao`, com filtro por origem (MANUAL ou IMPORTACAO). O histórico guarda quem alterou, a origem, o mês, a confecção, a categoria e os valores novos e antigos.
- Índices para o RNF01 (resposta em até 3 segundos com 10.000 vendas) e `teste_desempenho.sql`.
- `docker-compose.yml` com MySQL 8.0 que carrega o `banco_completo.sql`, com healthcheck, e workflow do GitHub Actions que confere tabelas, dados, view, procedures e triggers a cada push e Pull Request.
- Versão SQLite do schema (`schema_sqlite.sql`) e `gerar_sqlite.py`, que gera o `extensao.db`.
- Seção "Backup e restauração" no README e pasta `backups/` ignorada pelo Git.
- Coluna `nome_fonte` (VARCHAR(200), padrão "Fonte não informada") em `lancamento_mensal`, nome usado pela entidade `LancamentoMensal` do back-end.

### Alterado
- **Incompatível:** a tabela `log_lancamento` passa a se chamar `historico_lancamento` (`id_log` → `id_historico`, `data_log` → `data_alteracao`), e os triggers passam a se chamar `trg_historico_lancamento_update` e `trg_historico_lancamento_delete`.
- **Incompatível:** `atualizar_lancamento`, `cancelar_lancamento` e `excluir_lancamento` recebem o id do usuário como último parâmetro.
- **Incompatível (alinhamento ao SRS):** `cidade` aceita só Toritama, Caruaru e Santa Cruz do Capibaribe, em PE (RF02).
- **Incompatível (alinhamento ao SRS):** `lancamento_mensal` ganha a coluna obrigatória `fonte_dado` (ENTREVISTA, QUESTIONARIO ou FONTE_SECUNDARIA, RF04), e `inserir_lancamento` recebe a fonte do dado como último parâmetro.
- **Incompatível (alinhamento ao SRS):** `item_relatorio.uf` vira `id_cidade` (FK para `cidade`): o relatório REGIONAL compara as cidades do polo.
- **Incompatível (alinhamento ao SRS):** o perfil `CONFECCAO` passa a se chamar `EMPRESARIO` (RF09). O tipo de confecção (`CONFECCAO` ou `FACCAO`) não muda.
- Nome da categoria limitado a 50 caracteres (RF01).
- Tendência com limiar inclusivo de 5%: ALTA a partir de +5% e QUEDA a partir de −5% (RF06).
- `cenario_concorrencia.percentual_impacto` ganha o `CHECK chk_cenario_impacto`, que aceita só valores de 0 a 100 (RF07, RN06).

### Corrigido
- Senhas dos usuários de exemplo em BCrypt, o formato que a API confere (antes o login respondia 401).
- Acentos gravados errado quando o container do MySQL carrega os scripts (`Fonte não informada` virava `Fonte nÃ£o informada`): os scripts passam a começar com `SET NAMES utf8mb4`.
- O `docker-compose.yml` da raiz carrega também a massa de dados de demonstração.

### Removido
- As atualizações manuais `database/migrations/` (v0.4.0 a v0.5.1), substituídas pelo Flyway.

### Fora do escopo
O TRAMA é um painel de inteligência de dados para as confecções do Polo Têxtil do Agreste, e não um marketplace: não tem pedidos, produtos, artesãos nem taxa de plataforma. Os dados são lançamentos mensais agregados por confecção, categoria e mês. Ficaram de fora:
- **DB-01 e DB-03:** pedidos corporativos e catálogo de artesanato.
- **DB-02 (#12):** avaliação do artesão, com nota e depoimento do cliente por pedido.
- **DB-05 (#65):** histórico de preços de produto, com trigger de auditoria.
- **DB-06 (#66):** fechamento mensal de comissões, com repasse ao artesão e taxa de 10% da plataforma.

As versões das DB-02, DB-05 e DB-06 feitas no antigo repositório de Banco de Dados continuam guardadas na branch `banco-de-dados/main`.

## [0.3.1] - 2026-10-27

### Alterado
- O projeto passa a se chamar **TRAMA** (antes RedeSulanca) no README e no minimundo.

### Adicionado
- Este `CHANGELOG.md`, com o histórico das versões.

## [0.3.0] - 2026-10-27

### Alterado
- Scripts SQL revisados e organizados em arquivos separados: estrutura, inserts, consultas, procedures e triggers.
- Ajustes nas transações e nos comandos de importação de dados.
- `banco_completo.sql` atualizado com todas as mudanças.

### Corrigido
- Quantidade de linhas informada na importação.

## [0.2.0] - 2026-10-16

### Adicionado
- Tabela de auditoria `log_lancamento` no schema.
- Dados de exemplo (`inserts.sql`) e consulta de todas as tabelas (`selects.sql`).
- Procedures para inserir, atualizar, cancelar e excluir lançamentos.
- Triggers que registram UPDATE e DELETE de lançamentos em `log_lancamento`.
- Transações de importação e de geração de relatório com `COMMIT`, `ROLLBACK` e `SAVEPOINT`.
- Consultas com `JOIN`, `GROUP BY`, `COUNT`, `AVG`, `MAX` e `MIN`.
- Minimundo (`docs/minimundo.md`) com contexto, usuários, regras de negócio e requisitos.
- Script único `banco_completo.sql`, que recria o banco do zero.

### Alterado
- Histórico de lançamento incluído nos modelos conceitual e lógico; regras do minimundo padronizadas no README.

## [0.1.0] - 2026-09-29

### Adicionado
- Schema inicial do banco (`schema.sql`) com as 10 tabelas.
- Modelos conceitual e lógico, relacionamentos, cardinalidades e chaves estrangeiras documentados no README.

[Não lançado]: https://github.com/AstralCommits/TRAMA/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/AstralCommits/TRAMA/releases/tag/v1.0.0
[0.3.1]: https://github.com/AstralCommits/Banco-de-Dados/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/AstralCommits/Banco-de-Dados/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/AstralCommits/Banco-de-Dados/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/AstralCommits/Banco-de-Dados/releases/tag/v0.1.0
