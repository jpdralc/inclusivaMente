# InclusivaMente Matemática

Plataforma educacional web de matemática em **2D, 3D e Realidade Aumentada (WebAR)** com foco em acessibilidade cognitiva e sensorial para crianças neurodivergentes (**TEA, TDAH, dislexia, discalculia e disortografia**).

- **Site / Landing Page:** [https://inclusivamente-matematica.vercel.app](https://inclusivamente-matematica.vercel.app)
- **Aplicação Publicada (Web / PWA):** [https://inclusivamente-lemon.vercel.app/](https://inclusivamente-lemon.vercel.app/)

---

## Origem do Projeto

Este sistema é a evolução do projeto original **InclusivaMente**, idealizado inicialmente na disciplina de **Computação Gráfica** a partir de uma demanda real apresentada pela psicopedagoga **Valentina Sanxo**. O objetivo desde a concepção foi transformar materiais concretos de apoio psicopedagógico, como cilindros, sequências lógicas, Material Dourado, ábaco e sólidos geométricos, em experiências digitais acessíveis, não punitivas e utilizáveis em dispositivos comuns.

---

## Principais Funcionalidades

- **Separação estrita Mediador vs. Aluno**: a criança interage em um ambiente limpo, com 1 exercício por vez, sem cronômetros regressivos, sem vidas e sem punição por erro; o mediador acessa o **Modo Tutor** segurando o ícone discreto de cadeado por 3 segundos.
- **Trilha Pedagógica em 7 Módulos**:
  0. **Comece por aqui (Seriação 3D/AR)**: noção de maior e menor com cilindros 3D/AR (Sim/Não e ordenação de 2, 3 e 4 cilindros, com ou sem cor).
  1. **O que são números**: traçado guiado de números (1 algarismo e 2 algarismos variados) + 7 níveis progressivos de associação entre algarismos, bolinhas canônicas, barrinhas e palavras.
  2. **Contagem e ordenação**: ordenação na **Minhoquinha** (crescente da cabeça para a cauda e decrescente invertida, com cards de números, bolinhas e barrinhas) + sequências numéricas com lacunas (1 a 5, 1 a 10 e 1 a 20).
  3. **Associação 1:1**: exploração 3D/AR do Material Dourado, contagem de animais (Sapos e Casinha 3D/AR) e Estrelas no Ten-Frame.
  4. **Sistema Decimal**: composição no Material Dourado 3D/AR, Ábaco 3D/AR interativo e ordenação de grandezas.
  5. **Operações**: adição, subtração, multiplicação e divisão em 4 níveis (numérico ao simbólico).
  6. **Geometria Espacial**: figuras planas 2D, planificação 3D com controle contínuo sem erro e exploração de faces, arestas e vértices.
- **Acessibilidade Cognitiva e Sensorial (GAIA + `.horcel`)**:
  - Modos **Low-Sensory** e **Alto Contraste** (mutuamente exclusivos).
  - Fonte **OpenDyslexic**, 4 temas visuais (`Flat`, `Cartoon`, `Padrão`, `Gradient Glow`), leitura por voz (TTS) com ritmo configurável (`Padrão`/`Lento`) e controles independentes de volume (música, efeitos e voz) com curva perceptual.
- **Mesa 3D e WebAR local**: processamento 100% local via WebXR com ativação padrão em aparelhos Android compatíveis e fallback automático para **Mesa 3D** (incluindo iOS e desktops).
- **PWA e Resiliência Offline**: instalável no Android e no iOS, com cache de assets via Service Worker e fila local para sincronização automática do progresso quando a conexão retorna.
- **Conformidade LGPD**: registro explícito e versionado de consentimento do educador/responsável por perfil de aluno.

---

## Arquitetura e Tecnologias

O repositório é estruturado como um **Monorepo (NPM Workspaces)**:

```text
.
├── apps/
│   ├── web/        # Frontend Astro 5 + React 19 + Tailwind + Three.js / R3F / WebXR + PWA
│   └── api/        # Backend Fastify 5 + Drizzle ORM + PostgreSQL (Neon)
├── packages/
│   └── shared/     # Catálogo de módulos, DTOs e schemas Zod compartilhados
├── api/            # Entrypoint serverless para deploy na Vercel
└── scripts/
    └── dev.mjs     # Script unificado que inicia API e Web juntos
```

**Stack principal:**
- **Frontend:** Astro 5, React 19, TypeScript estrito, Tailwind CSS, Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/xr`, `@hello-pangea/dnd`.
- **Backend:** Fastify 5, Drizzle ORM, PostgreSQL (`postgres` / Neon), autenticação por sessão com cookies (`@fastify/cookie`, `jose`), validação com Zod.
- **Qualidade e Acessibilidade:** diretrizes **GAIA (UFSCar)** para TEA e **`.horcel`** para TDAH/dislexia/discalculia/disortografia aplicadas nos componentes e tokens visuais.

---

## Manual de Execução

### 1. Pré-requisitos

- **Node.js** `20.12+` (recomendado `22+`)
- **npm** `10+`
- **Banco PostgreSQL** (opcional, necessário apenas na **Opção B** para login de educador e sincronização em nuvem).

### 2. Clonar o repositório e instalar dependências

```bash
git clone https://github.com/jpdralc/inclusivaMente
cd <PASTA_DO_REPOSITORIO>
npm install
npm --workspace=packages/shared run build
```

---

### Opção A: Execução Rápida sem Banco de Dados (somente `LocalStorage`)

Ideal para validação rápida pelo avaliador/professor, **sem precisar configurar `.env` nem banco de dados**:

```bash
npm run dev:web
```

1. Acesse `http://localhost:4321`.
2. Após o onboarding, clique em **"Usar sem conta neste aparelho"** e crie um perfil local.
3. Todos os **7 módulos pedagógicos**, atividades 2D/3D/WebAR, Modo Tutor (reordenação e ativação de fases), preferências sensoriais, temas, progresso e conquistas funcionam integralmente salvos no `LocalStorage` do navegador.

*(Apenas o login/cadastro de conta de educador em nuvem e o painel de desempenho remoto dependem da API/PostgreSQL da Opção B.)*

---

### Opção B: Execução Completa (Frontend + API Fastify + PostgreSQL)

#### 1. Configurar variáveis de ambiente

Crie um arquivo `.env` na **raiz do projeto** com as variáveis abaixo:

```env
# Conexão PostgreSQL (obrigatória para a API)
DATABASE_URL="postgresql://usuario:senha@host:5432/inclusivamente?sslmode=require"

# Opcional: URL com connection pooling (Neon)
# DATABASE_URL_POOLED="postgresql://usuario:senha@host-pooler:5432/inclusivamente?sslmode=require"

# Chave secreta para assinatura de tokens/cookies de sessão
AUTH_SECRET="troque-por-uma-chave-segura-com-32-caracteres"

# Porta da API Fastify (padrão: 3001)
PORT=3001

# Origens permitidas no CORS (opcional; se omitido libera origem da requisição em dev)
CORS_ORIGIN="http://localhost:4321"

# Base opcional para modelos 3D (vazio resolve para /models)
PUBLIC_ASSETS_BASE_URL=""
```

#### 2. Preparar o banco de dados

Com o `DATABASE_URL` configurado no `.env`, crie as tabelas e popule os dados iniciais (conquistas):

```bash
npm --workspace=apps/api run db:push
npm --workspace=apps/api run db:seed
```

#### 3. Executar API e Frontend juntos

```bash
npm run dev
```

Ou, se preferir iniciar em dois terminais separados:

```bash
# Terminal 1: API Fastify (porta 3001)
npm run dev:api

# Terminal 2: Frontend Astro/Vite (porta 4321)
npm run dev:web
```

Após iniciar, acesse:
- **Aplicação Web:** `http://localhost:4321`
- **Healthcheck da API:** `http://localhost:3001/api/health`

> Em desenvolvimento, o Vite faz proxy automático de `/api/*` para `http://127.0.0.1:3001`.

---

### 3. Build de produção e testes automatizados

Para compilar todos os workspaces (`shared`, `api` e `web` com verificação de tipos `astro check`):

```bash
npm run build
```

Para executar a suíte de testes (`packages/shared` e `apps/api`):

```bash
npm run test
```

#### Passo a passo para rodar os testes unitários individuais da equipe (Lista de Avaliação 3)

Os testes unitários foram implementados com a ferramenta nativa **`node:test`** e **`node:assert/strict`** (executados com `tsx` no frontend e `node --test` nos workspaces compilados), sem necessidade de banco de dados ou `.env`.

1. **Preparação inicial (executar na raiz do projeto):**

```bash
npm install
npm --workspace=packages/shared run build
npm --workspace=apps/api run build
```

2. **Executar os 10 testes unitários de cada membro individualmente:**

| Membro | Matrícula | Módulo Testado | Arquivo de Teste | Comando para Executar |
| :--- | :--- | :--- | :--- | :--- |
| Ana Vitória Pinheiro Gomes | 571392 | Traçado de Números (`numberTracePaths`) | `apps/web/src/lib/numberTracePaths.ana.test.ts` | `npx tsx --test apps/web/src/lib/numberTracePaths.ana.test.ts` |
| Débora Monte Loiola | 566813 | Associação de Números (`module1Levels`) | `apps/web/src/lib/module1Levels.debora.test.ts` | `npx tsx --test apps/web/src/lib/module1Levels.debora.test.ts` |
| Diana Maria Melo Matos | 569948 | Contagem de Sapos (`saposLevels`) | `apps/web/src/lib/saposLevels.diana.test.ts` | `npx tsx --test apps/web/src/lib/saposLevels.diana.test.ts` |
| João Pedro Alcântara Barbosa | 571390 | Plano de Módulo e Reordenação (`modulePlan`) | `apps/web/src/lib/modulePlan.joao_pedro.test.ts` | `npx tsx --test apps/web/src/lib/modulePlan.joao_pedro.test.ts` |
| João Victor Barros Leitão de Carvalho Britto | 564820 | Sessão Local e Fila Offline (`session` e `progressSync`) | `apps/web/src/lib/session.joao_victor.test.ts` | `npx tsx --test apps/web/src/lib/session.joao_victor.test.ts` |
| Joel Anderson Rodrigues | 571518 | Schemas Zod e Catálogo (`packages/shared`) | `packages/shared/src/shared.joel.test.ts` | `node --test packages/shared/dist/shared.joel.test.js` |
| Ricardo Coimbra Bacelar Filho | 567402 | Segurança e Sessões (`apps/api/src/lib/security`) | `apps/api/src/lib/security.ricardo.test.ts` | `node --test apps/api/dist/lib/security.ricardo.test.js` |

3. **Resultado esperado:** cada comando executa **10 testes unitários** independentes e exibe `tests 10 / pass 10 / fail 0` no terminal.

Para pré-visualizar o build estático do frontend localmente (também funciona 100% em modo `LocalStorage` sem `.env`):

```bash
npm --workspace=apps/web run preview
```

### 4. Instalação como PWA e uso em WebAR

- **PWA no Android (Chrome):** acesse a URL da aplicação via **HTTPS** ([https://inclusivamente-lemon.vercel.app/](https://inclusivamente-lemon.vercel.app/)) → menu `⋮` → **Instalar aplicativo** (ou use o botão **Instalar aplicativo no dispositivo** dentro de **Configurações** no Modo Tutor).
- **PWA no iOS (Safari):** acesse a URL no Safari → toque em **Compartilhar** → **Adicionar à Tela de Início**.
- **WebAR:** requer **HTTPS** e dispositivo **Android com suporte a WebXR (`immersive-ar`)**, onde o modo WebAR já vem ativado por padrão. Em iOS e desktops, a aplicação utiliza automaticamente a **Mesa 3D**.

---

## Referências

O desenvolvimento do InclusivaMente Matemática foi fundamentado
em pesquisas científicas, diretrizes de acessibilidade,
materiais pedagógicos e referências tecnológicas.

As fontes consultadas estão organizadas em:

📚 [REFERENCES.md — Referências bibliográficas e técnicas](./REFERENCES.md)

## Guia Rápido de Uso

1. Ao abrir a aplicação pela primeira vez, percorra o **Onboarding** (ou clique em *Pular introdução*) e crie um perfil de aluno (com conta de educador ou localmente).
2. No **Hub de Trilhas**, escolha qualquer módulo para iniciar as atividades no modo aluno.
3. Para abrir o **Modo Tutor**, segure o ícone discreto de cadeado no canto superior direito por **3 segundos**. Nele é possível:
   - Configurar e reordenar as fases de cada módulo;
   - Ajustar preferências sensoriais, temas, fonte `OpenDyslexic`, TTS e volumes;
   - Acompanhar o painel de desempenho e trocar ou criar perfis de alunos.

---

## Equipe

- Ana Vitória Pinheiro Gomes - 571392
- Débora Monte Loiola - 566813
- Diana Maria Melo Matos - 569948
- João Pedro Alcântara Barbosa - 571390
- João Victor Barros Leitão de Carvalho Britto - 564820
- Joel Anderson Rodrigues - 571518
- Ricardo Coimbra Bacelar Filho - 567402
