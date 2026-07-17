# Nexus — CRM de Proteção Veicular

Plataforma de gestão comercial multi-nível (Administrador / Gestor / Colaborador) para empresas de proteção veicular, com autenticação segura, RBAC, quadro Kanban de leads, importação de planilhas, lançamento diário de atividades, links pessoais de captação, metas, ranking, relatórios exportáveis e comunicação interna.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + componentes no padrão shadcn/ui (Radix UI primitives, escritos manualmente neste projeto)
- **@dnd-kit** para o quadro Kanban com arrastar-e-soltar
- **xlsx (SheetJS)** para leitura de planilhas na importação de leads
- **Framer Motion** para micro-animações
- **PostgreSQL** + **Prisma ORM 7** (driver adapter `@prisma/adapter-pg`)
- **NextAuth (Auth.js) v5** — Credentials Provider, sessão JWT, RBAC via middleware
- **Recharts** para gráficos
- **exceljs** / **jsPDF** para exportação de relatórios (Excel/PDF), CSV nativo

## Funcionalidades principais

- **Quadro Kanban de leads** com 8 etapas (Contato Realizado → Interação → Cotação → Negociação → Fechamento → Pendência → Vistoria → Ativo), arrastar-e-soltar entre colunas, marcação de "perdido".
- **Importação de planilha** (.xlsx/.xls/.csv) com mapeamento de colunas e conversão em leads.
- **Links pessoais** (executivo e afiliado) por vendedor — página pública de cotação (`/cotacao/[code]`) que gera leads automaticamente.
- **Lançamento diário** de cotações, vendas e ativações por vendedor, com visão agregada para o gestor.
- Gestão de usuários, equipes, metas, ranking, comunicados, aprovações, documentos, treinamentos, auditoria e relatórios exportáveis.

## Setup local

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Configure o banco de dados PostgreSQL e crie um arquivo `.env` na raiz (veja `.env` de exemplo já commitado como referência de formato, mas **nunca** commite segredos reais):

   ```bash
   DATABASE_URL="postgresql://usuario:senha@localhost:5432/dashboard_premium?schema=public"
   AUTH_SECRET="uma-string-aleatoria-de-32-caracteres-ou-mais"
   NEXTAUTH_URL="http://localhost:3000"
   ```

3. Rode as migrations e o seed:

   ```bash
   npx prisma migrate dev
   npm run db:seed
   ```

4. Suba o servidor:

   ```bash
   npm run dev
   ```

## Credenciais de demonstração (após o seed)

| Papel        | E-mail                        | Senha       |
| ------------ | ------------------------------ | ----------- |
| Administrador | admin@dashboard.com            | Senha@123   |
| Gestor        | gestor1@dashboard.com           | Senha@123   |
| Colaborador   | colaborador2@dashboard.com      | Senha@123   |

> Alguns colaboradores são gerados com status `Inativo` aleatoriamente pelo seed — o login corretamente rejeita essas contas. Use `colaborador2` a `colaborador12` caso alguma esteja inativa.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção
- `npm run start` — servidor de produção
- `npm run lint` — ESLint
- `npm run db:migrate` — `prisma migrate dev`
- `npm run db:seed` — popula o banco com dados de demonstração
- `npm run db:studio` — abre o Prisma Studio

## Arquitetura

- `src/app` — rotas (App Router), separadas por papel: `/admin`, `/gestor`, `/colaborador`, além de `/login`, `/forgot-password`, `/reset-password`, `/cotacao/[code]` (pública).
- `src/auth.ts` / `src/auth.config.ts` — configuração do NextAuth (Credentials + RBAC).
- `src/middleware.ts` — proteção de rotas por papel.
- `src/lib/data` — camada de acesso a dados (KPIs, funil, ranking, metas, leads) com escopo por `GLOBAL` / `TEAM` / `USER`.
- `src/lib/actions` — Server Actions (mutações): usuários, equipes, leads, metas, comunicados, aprovações, documentos, treinamentos, relatórios, lançamento diário, importação em massa, autenticação.
- `src/components/leads` — quadro Kanban, card de lead, formulário de lead, importador de planilha.
- `src/components/ui` — componentes de design system (estilo shadcn/ui, escritos à mão sobre Radix UI).
- `prisma/schema.prisma` — modelo de dados completo (`Lead`, `DailyLog`, `Goal`, `User`, `Team`, etc).
- `prisma/seed.ts` — dados de demonstração (usuários, equipes, leads, metas, lançamentos diários, comunicados, agenda, conquistas).

## Segurança

- Senhas com hash `bcrypt` (12 rounds).
- Sessão JWT via NextAuth, RBAC reforçado tanto no middleware quanto em cada Server Action/página (`requireRole`).
- Recuperação de senha via token com expiração de 1 hora (o link é logado no console do servidor — em produção seria enviado por e-mail via um provedor como Resend/SES/SendGrid).
- Auditoria completa (`AuditLog`) de login, alterações, exclusões e mudanças de senha/status.
