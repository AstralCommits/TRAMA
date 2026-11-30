# TRAMA | Front-end

Interface web do [TRAMA](../README.md). Os comandos deste documento rodam dentro da pasta `frontend/`, onde fica o `package.json`.

A aplicação junta o site institucional e a área de gestão. O site é a porta de entrada: cadastro, login ou demonstração levam ao painel em `/app`. O código veio do protótipo feito no Base44 e foi adaptado para rodar sozinho, sem a plataforma.

## Tecnologias

- React 19 em JavaScript (`.jsx`), sem TypeScript
- TanStack Router (rotas por arquivo em `src/routes/`) e TanStack Query
- Vite 7 e Tailwind CSS 3, com os componentes base do shadcn/ui
- Recharts para os gráficos
- Vitest para os testes e oxlint para o lint

## Como rodar

Precisa do Node.js 22.12 ou superior.

```powershell
npm install
npm run dev
```

Depois, abra `http://localhost:3000`.

Para subir banco, API e front juntos, use o `docker compose` da [raiz do repositório](../README.md#como-rodar).

### Outros comandos

| Comando | O que faz |
|---|---|
| `npm run lint` | Lint com o oxlint |
| `npm run typecheck` | Gera a árvore de rotas e confere imports e sintaxe com o `tsc` |
| `npm test` | Testes com o Vitest |
| `npm run build` | Build de produção em `dist/` |
| `npm start` | Serve o `dist/` com o `server.mjs` na porta 3000 (ou `PORT`) |
| `npm run api:types` | Gera `src/types/api.gen.ts` a partir do contrato [`docs/api/openapi.json`](../docs/api/openapi.json) |

O workflow [`frontend.yml`](../.github/workflows/frontend.yml) roda lint, typecheck, testes e build em todo Pull Request que altera esta pasta e confere se os tipos gerados estão iguais ao contrato.

## Como entrar

- **Cadastrar-se:** em três passos (empresa com CNPJ validado, responsável e senha), cria a conta e já entra no painel com o nome da confecção. A conta fica neste navegador.
- **Entrar:** com o e-mail e a senha de uma conta criada no navegador. Cada conta vê só os próprios dados.
- **Entrar na demonstração:** abre a Confecção Boa Trama com vendas, peças, estoque e produção de exemplo, e deixa escolher o perfil.

As contas e os dados ficam no `localStorage`, pelo [`src/api/client.js`](src/api/client.js), com a senha em hash SHA-256. Isso permite testar o fluxo, mas não substitui a autenticação no servidor.

## Módulos da área de gestão

| Módulo | O que mostra |
|---|---|
| Início | Faturamento, peças vendidas, ticket médio, mais vendido, gráfico dos últimos 6 meses, vendas por categoria e alertas |
| Indicadores | Faturamento mês a mês, por categoria, cidade e canal |
| Tendências | O que sobe no seu negócio e no mercado do Agreste, com destaque da semana |
| Catálogo | Peças com foto, preço, tamanhos e quanto já venderam |
| Vendas | Vendas por mês, cadastro de venda e importação de planilha |
| Estoque | Itens, custo e alerta de estoque mínimo |
| Clientes e fornecedores | Contatos de quem compra e de quem vende para a confecção |
| Produção | Ordens do corte à entrega |
| Empresa | Equipe, código de acesso, categorias e dados da confecção |
| Comparar | Produtos lado a lado e posição em relação à região |
| Simular | Quanto a confecção perderia se vendesse menos |

O **Assistente da TRAMA** (botão no canto inferior direito) responde perguntas prontas sobre as vendas com regras fixas em [`src/lib/analytics.js`](src/lib/analytics.js). Ainda não usa um modelo de IA.

## Perfis

| Perfil | Acesso |
|---|---|
| Administrador | Tudo, com edição |
| Responsável por setor | Edita vendas, catálogo, estoque, clientes e produção; só consulta Início, Indicadores, Tendências, Comparar e Simular; não abre Empresa |
| Funcionário | Só consulta; não abre Indicadores, Comparar, Simular nem Empresa |

A regra fica em `ACCESS_MATRIX` ([`src/hooks/useWorkspace.jsx`](src/hooks/useWorkspace.jsx)). O menu esconde o que o perfil não vê, e [`src/routes/_workspace.jsx`](src/routes/_workspace.jsx) bloqueia quem abre o endereço direto.

## Limites desta versão

O front ainda não conversa com a API Spring Boot: login, cadastro e dados ficam no navegador. Recuperação de senha por e-mail e sincronização entre dispositivos ainda não existem. Para ligar à API, é o [`src/api/client.js`](src/api/client.js) que troca de implementação, porque ele mantém a mesma interface (`api.auth` e `api.entities.<Nome>`) que o resto do código usa.

## Estrutura

```
frontend/
├── src/
│   ├── routes/         páginas (TanStack Router): site, login, cadastro e as telas de /app
│   ├── components/
│   │   ├── site/       site institucional
│   │   ├── auth/       login, cadastro e recuperação de senha
│   │   ├── app/        área de gestão: menu, cartões, gráficos, diálogos e assistente
│   │   └── ui/         componentes base do shadcn
│   ├── api/            cliente de dados (contas e registros no navegador)
│   ├── hooks/          useWorkspace: dados, perfis e ações da área de gestão
│   ├── lib/            cálculos, formatação, dados da demonstração e regras de acesso
│   └── types/          tipos da API; api.gen.ts é gerado a partir do contrato
├── public/img/         fotos das peças, tendências, vitrine e logo
├── public/images/      logo usada no README da raiz
├── assets/             arquivos originais da identidade visual
├── server.mjs          servidor de produção (arquivos do build e /api/health)
├── Dockerfile          imagem usada pelo docker compose
├── package.json
└── vite.config.js      junto com tsr.config.json, jsconfig.json e tailwind.config.js
```

## Mais informações

- [Relatório de implementação e testes](../docs/frontend/relatorio-implementacao-e-testes.md) (versão anterior do front)
- [Pacotes de entrega antigos](../docs/frontend/pacotes-de-entrega.md)

## Equipe

Maria Nicolle, Júlio Cesar Braga e Gyovanna Gabrielly.
