# Arquitectura y Reglas Técnicas (SIGA-LT)

Contexto de negocio, roles y alcance: [docs/contexto_de_sistema_siga_lt.md](docs/contexto_de_sistema_siga_lt.md).

## 1. Stack Base

- **App:** Next.js (App Router, React 19), Tailwind CSS v4, shadcn UI, `react-aria-components`, Zod.
- **Datos y Auth:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`), PostgreSQL + RLS (`supabase/migrations/`).
- **Testing:** Vitest 5 (`frontend` en JSDOM + `@testing-library/jest-dom`, `backend` en Node) y `@electric-sql/pglite` (PostgreSQL WASM en memoria sin Docker).

## 2. Errores y Server Actions

- **`lib/errors.ts`:** `DomainError(message, code)` para errores de negocio/servicios (sin dependencias web).
- **`lib/safe-action.ts`** (retorna `ActionResponse<T>`):
  - `createBaseAction({ schema, handler })`: Agnóstica de Supabase. Normaliza `FormData`/objeto → valida con Zod (`fieldErrors`) → ejecuta `handler({ input })` → relanza `NEXT_REDIRECT` → mapea `DomainError` a `ActionError` → oculta errores no controlados.
  - `createAction({ schema, roles, handler })`: Inyecta `{ input, supabase }` (`createClient()`). Si `roles` (`readonly RolUsuario[]`) se define con elementos, exige sesión activa y rol permitido; si se omite o está vacío, omite validación de sesión/rol.
  - `createAdminAction({ schema, errorMessage, handler })`: Exige sesión + rol `SUPERADMINISTRADOR`. Inyecta `{ input, supabase, user }` con cliente elevado (`createAdminClient()`).

## 3. Estructura de Módulos (`features/<modulo>/`)

- **`<modulo>.schemas.ts`:** Schemas Zod y tipos `z.infer` (isomórfico).
- **`<modulo>.routes.ts`:** Políticas locales (`RoutePolicy`) del módulo.
- **`<modulo>.service.ts`:** Lógica de negocio pura. Recibe `AppSupabaseClient` (`lib/supabase/types.ts`). **Prohibido** importar APIs de Next.js (`cookies`, `FormData`, `redirect`). Lanza `DomainError`.
  - **Regla de Retorno en Mutaciones:** En toda operación de creación o actualización (`insert` / `update`), es **obligatorio** encadenar `.select().single()` y retornar la entidad persistida completa (aprovechando `RETURNING *` de PostgreSQL). **Prohibido** retornar objetos artificiales como `{ success: true }`, ya que descartan los datos generados por la BD y producen respuestas redundantes tipo `{ success: true, data: { success: true } }` en las acciones.
- **`<modulo>.actions.ts`:** Capa `'use server'`. Usa `createAction` / `createAdminAction`, delega al servicio retornando la entidad en `data` (o ejecutando `redirect(...)` si aplica el patrón Post-Redirect-Get).

## 4. Control de Acceso, Proxy y Clientes Supabase

- **Rutas y Acceso:**
  - `lib/routes/routes.generator.ts`: Escanea `features/**/*.routes.ts` en build time y genera `routes.generated.ts` (`ROUTE_POLICIES`).
  - `features/access/access.schemas.ts`: `RolUsuario`, `AccessRequest`, `AccessDecision` (`allow`, `redirect`, `rewrite`), guardia `esRolUsuario` y re-export de `ROUTE_POLICIES` (Default Deny en rutas privadas).
  - `features/access/access.service.ts`: Lógica pura sin web/DB (`evaluateRequest`, `esUsuarioActivo`, `verificarRol`).
  - `proxy.ts`: Conecta Supabase con `accessService`, propaga cookies, limpia `searchParams` en `redirect` y los preserva en `rewrite`.
- **Clientes (`lib/supabase/`):**
  - `client.ts` (`createBrowserClient`), `server.ts` (`createServerClient`), `admin.ts` (`createAdminClient`, `service_role`).
  - `middleware.ts`: Adaptador HTTP exclusivo de infraestructura; refresca sesión (`supabase.auth.getUser()`), gestiona cookies y retorna `{ user, response }` (cero lógica de negocio).
  - `database.types.ts`: 100% autogenerado (`pnpm codegen:types`). **Prohibido** editarlo manualmente.
  - `types.ts`: Define `AppSupabaseClient = SupabaseClient<Database>`.

## 5. Esquemas Compartidos (`lib/schemas/`)

- **`pagination.schemas.ts`:** `paginationParamsSchema` (`pagina >= 1` def `1`, `limite` 1..100 def `10`, con coerción numérica), `PaginationParams` y `PaginatedResult<T>`. **Regla DRY:** Toda acción/servicio paginado debe usar o extender `paginationParamsSchema.extend({ ... })`.
- **`usuario.schemas.ts`:** `perfilBaseSchema` (datos personales/identidad compartidos entre personal y estudiantes).
- **`geografia.schemas.ts`:** `paisSchema`, `municipioColombiaSchema` y `DEPARTAMENTOS_COLOMBIA`.

## 6. Pruebas y TDD

- **Reglas TDD y Caja Negra:** Un archivo por slice (`*.actions.test.ts`, `*.service.test.ts`). Ciclo Rojo → Verde. Validar solo interfaz pública y estado observable; valores esperados independientes de la implementación. **Prohibido** espiar llamadas internas del SDK (`toHaveBeenCalled` en `.from/.select`) o acoplar a frases literales completas (usar `DomainError.code`, `stringMatching` con palabras clave y estados ARIA como `toBeInvalid()`).
- **Scripts:** `pnpm test` (`backend` + `frontend`, excluye DB), `pnpm test:back` (Node), `pnpm test:ui` (JSDOM), `pnpm test:db` (PGlite SQL/RLS en `vitest.db.config.mts`).
- **Infraestructura y Mocks (`test/`):**
  - `vitest.config.mts` ejecuta `clearMocks` y `unstubEnvs` automáticamente; **no agregar** `beforeEach(() => vi.clearAllMocks())`.
  - `test/setup.backend.ts` mockea solo SDKs externos (`@supabase/ssr`, `@supabase/supabase-js`, `next/headers`, `next/navigation`). **Prohibido** declarar `vi.mock` sobre `@/lib/supabase/*` o `next/navigation` en los tests.
  - **Actions (`*.actions.test.ts`):** Usar `setupActionTest({ session, seed, authUsers, rpcs })` y `expectRedirect(promise, destination)` (`test/action-harness.ts`), sobre `createFakeSupabase` (`test/supabase-fake.ts`, `seed` tipado, fallos con `fake.failOnce(...)`, aserciones sobre `fake.db` / `fake.auth`).
  - **Schemas/Rutas:** Usar `it.each` y `expectFieldError(schema, input, field)` (`test/zod-helper.ts`).
  - **UI (`*.test.tsx`):** Matchers `@testing-library/jest-dom` (`toBeInTheDocument`, `toBeInvalid`, `toBeDisabled`, `toHaveValue`) y `role="alert"`. `@phosphor-icons/react` ya está stubbeado en `test/setup.frontend.ts`.
  - **DB (`supabase/tests/database.test.ts`, `pglite-harness.ts`):** Aplica `supabase/migrations/*.sql` en PGlite y valida constraints, vistas, triggers, RPCs y RLS con `withRollback`, `seedAuthAndProfile`, `authenticateAs` y `expectSqlError` (`SAVEPOINT`).

## 7. Ejecución Acotada desde `.ai/PLAN.md`

Cuando el prompt indique ejecutar un paso de `.ai/PLAN.md`:

- Lee **únicamente** los archivos listados en el plan; no ejecutes búsquedas exploratorias (`glob`/`grep`) en el resto del repositorio.
- No modifiques archivos fuera de la lista autorizada y detente inmediatamente tras correr el comando de verificación.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
