# TRAMA | Front-end

Interface web do [TRAMA](../README.md). Os comandos deste documento rodam dentro da pasta `frontend/`, onde fica o `package.json`.

A aplicação junta o site institucional e a área de gestão. O site é a porta de entrada: cadastro, login ou demonstração levam ao painel.

## Tecnologias

- React 19 com TanStack Router (rotas por arquivo em `src/routes/`)
- Vite 7 e Tailwind CSS 3, com componentes base do shadcn/ui (Radix)
- JavaScript (JSX), com checagem de tipos pelo `tsc` via `jsconfig.json`
- Vitest para os testes e oxlint para o lint

## Como rodar

Precisa do Node.js 22.12 ou superior.

```powershell
npm install
npm run dev
```

Depois, abra `http://localhost:3000`.

Para subir banco, API e front juntos, use o `docker compose` da [raiz do repositório](../README.md#como-rodar). Em produção, `npm run build` gera a pasta `dist/` e `npm start` a entrega com o [`server.mjs`](server.mjs), que também responde `GET /api/health`.

### Outros comandos

| Comando | O que faz |
|---|---|
| `npm run lint` | Lint com o oxlint |
| `npm run typecheck` | Gera a árvore de rotas e confere os tipos |
| `npm test` | Testes com o Vitest |
| `npm run build` | Build de produção |
| `npm run api:types` | Gera `src/types/api.gen.ts` a partir do contrato [`docs/api/openapi.json`](../docs/api/openapi.json) |

O workflow [`frontend.yml`](../.github/workflows/frontend.yml) roda esses comandos em todo Pull Request que altera esta pasta e confere se os tipos gerados estão iguais ao contrato.

## Como entrar

- **Entrar na demonstração:** abre a Confecção Boa Trama com seis meses de vendas de exemplo, sempre terminando no mês atual. Dá para trocar o perfil (Administrador, Responsável por setor e Funcionário) e ver o que cada um acessa.
- **Cadastrar-se:** cria a conta e a confecção em três passos (empresa, responsável e acesso) e entra no painel vazio, pronto para cadastrar peças e vendas.
- **Entrar:** usa uma conta criada pelo cadastro.

Nesta versão, contas e dados ficam no navegador (`localStorage`), por meio de [`src/api/client.js`](src/api/client.js). A senha é guardada com hash SHA-256. A ligação com a API Spring Boot da pasta [`backend/`](../backend/README.md) é feita trocando só a implementação desse arquivo, que já segue o formato das rotas do contrato.

## Dados de demonstração

Os dados de exemplo são gerados em [`src/lib/demoStore.js`](src/lib/demoStore.js) a partir da data do dia:

- seis meses de vendas, do mês atual para trás; o mês atual tem o volume de um mês cheio, distribuído pelos dias que já passaram;
- cada peça tem uma tendência mensal coerente com as tendências de mercado: short jeans, saia, blusa e tricô sobem; vestido, calça jogger e os moletons caem com o calor; a camiseta básica fica estável. Em cada mês do seletor há peças em alta e em queda;
- quando o mês vira, as vendas de exemplo são refeitas sozinhas e as vendas cadastradas por quem usa a demonstração continuam.

Todas as telas recebem as vendas na mesma ordem, da mais recente para a mais antiga (data e hora do registro), e usam as mesmas regras de [`src/lib/analytics.js`](src/lib/analytics.js) para "mais vendido", crescimento e comparação com o mês anterior.

## Módulos da área de gestão

| Módulo | O que mostra |
|---|---|
| Início | Faturamento, peças e ticket médio do mês, mais vendido, gráfico de 6 meses, categorias, alertas e últimas vendas |
| Indicadores | Os mesmos números por mês, cidade e canal, ranking de produtos e síntese do mês; dá acesso a Comparar e Simular |
| Tendências | O que sobe e cai no seu negócio e as tendências do mercado do Agreste |
| Catálogo | Peças com foto, preço, tamanhos e quanto já venderam |
| Vendas | Vendas do mês, cadastro de venda e importação de planilha |
| Estoque, Clientes e fornecedores, Produção | Cadastros de apoio, com alerta de estoque abaixo do mínimo e de produção atrasada |
| Empresa | Dados da confecção, equipe e categorias |

O assistente (botão no canto da tela) responde perguntas sobre vendas, mais vendido, cidades, categorias, estoque e o que produzir, sempre com os dados da conta.

## Limites desta versão

O front ainda não chama a API: os dados ficam no navegador de quem usa. Recuperação de senha e sincronização entre dispositivos dependem dessa ligação.

## Estrutura

```
frontend/
├── src/
│   ├── routes/         páginas (TanStack Router): site, login, cadastro e área /app
│   ├── components/     site, autenticação, área de gestão (app/) e componentes base (ui/)
│   ├── hooks/          useWorkspace: dados e ações da conta ou da demonstração
│   ├── lib/            regras de negócio (analytics), demonstração, formatação e permissões
│   ├── api/            client.js: contas e tabelas no navegador
│   └── types/          api.gen.ts, gerado a partir do contrato da API
├── public/             logo, ícones e fotos das peças
├── assets/             arquivos originais da identidade visual
├── server.mjs          servidor de produção do build
├── Dockerfile          imagem usada pelo docker compose
├── package.json
└── vite.config.js
```

## Mais informações

- [Relatório de implementação e testes](../docs/frontend/relatorio-implementacao-e-testes.md)
- [Pacotes de entrega antigos](../docs/frontend/pacotes-de-entrega.md)

## Equipe

Maria Nicolle, Júlio Cesar Braga e Gyovanna Gabrielly.
