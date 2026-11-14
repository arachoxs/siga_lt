# Guía de Arquitectura y Decisiones Técnicas (SIGA-LT)

Documento de referencia sobre los estándares y decisiones técnicas implementadas actualmente en el código base.
Para el contexto general del negocio, alcance, roles, reglas y límites del proyecto, consultar [docs/contexto_de_sistema_siga_lt.md](docs/contexto_de_sistema_siga_lt.md).

---

## 1. Stack Base Implementado
- **Framework:** Next.js (App Router, React 19).
- **Estilos y Componentes:** Tailwind CSS v4, shadcn UI, react-aria-components.
- **Base de Datos y Auth:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`), PostgreSQL con RLS en `supabase/migrations/`.
- **Validación:** Zod.
- **Testing:** Vitest 5 (`frontend` en JSDOM + `@testing-library/jest-dom`, `backend` en Node) y `@electric-sql/pglite` (PostgreSQL WASM en memoria para SQL/RLS sin Docker).

---

## 2. Manejo de Errores y Pipeline de Acciones

### `lib/errors.ts`
- Clase `DomainError(message, code)` para errores de lógica de negocio o fallas controladas de servicios. Desacoplada de cualquier framework web.

### `lib/safe-action.ts`
- Contrato tipado `ActionResponse<T>`.
- **`createBaseAction({ schema, handler })`**: Plantilla base agnóstica de Supabase.
  1. Normaliza `FormData` u objetos planos.
  2. Valida la entrada con el esquema Zod y retorna `fieldErrors` tipados.
  3. Ejecuta el handler inyectándole el `{ input }` validado.
  4. Relanzamiento de excepciones de redirección de Next.js (`NEXT_REDIRECT`).
  5. Mapea `DomainError` al mensaje visible en `ActionError`.
  6. Oculta excepciones no controladas bajo un mensaje genérico de servidor.
- **`createAction({ schema, roles, handler })`**: Fábrica estándar para acciones de sesión.
  - Inyecta automáticamente `{ input, supabase }`, donde `supabase` es el cliente de sesión actual (`createClient()`).
  - Opcionalmente recibe `roles` (`readonly RolUsuario[]`). Si se define, verifica sesión activa y comprueba que el usuario posea uno de los roles permitidos (usando el mensaje de error predeterminado); si no se provee o está vacío, se salta la validación de rol y sesión.
- **`createAdminAction({ schema, errorMessage, handler })`**: Fábrica de acciones de superadministrador.
  - Verifica sesión y rol `SUPERADMINISTRADOR`.
  - Inyecta `{ input, supabase, user }`, donde `supabase` es el cliente administrativo con bypass/elevado (`createAdminClient()`).

---

## 3. Estructura de Módulos (`features/<modulo>/`)

Las operaciones de backend se organizan bajo `features/` separando responsabilidades:

- **`<modulo>.schemas.ts`:**
  - Schemas Zod y tipos TypeScript inferidos (`z.infer`).
  - Isomórfico (usable en cliente y servidor).
- **`<modulo>.routes.ts`:**
  - Políticas de acceso locales (`RoutePolicy`) exclusivas de la feature.
- **`<modulo>.service.ts`:**
  - Casos de uso y reglas de negocio puras.
  - Recibe el cliente de Supabase tipado con `AppSupabaseClient` (`lib/supabase/types.ts`).
  - Cero dependencias de Next.js (`cookies`, `FormData`, `redirect`).
  - Lanza `DomainError` ante fallos de autenticación o reglas de negocio.
- **`<modulo>.actions.ts`:**
  - Capa de transporte con directiva `'use server'`.
  - Recibe el cliente `supabase` inyectado automáticamente según la fábrica (`createAction` o `createAdminAction`).
  - Delega la lógica de negocio al servicio.
  - Orquesta redirecciones web (`redirect('/')`).

---

## 4. Control de Acceso y Proxy
- **`lib/routes/`**: Generador en build time (`routes.generator.ts`). Escanea `features/**/*.routes.ts` y genera `routes.generated.ts` unificando `ROUTE_POLICIES`.
- **`features/access/`**: Lógica de enrutamiento pura y desacoplada de Next.js.
  - `access.schemas.ts`: `RolUsuario`, `AccessRequest`, `AccessDecision` (`allow`, `redirect`, `rewrite`), guardia `esRolUsuario` y re-export de `ROUTE_POLICIES`. Default Deny en rutas privadas.
  - `access.service.ts`: lógica pura sin dependencias web/DB (`evaluateRequest`, `esUsuarioActivo`, `verificarRol`).
- **`proxy.ts` (raíz)**: Orquestador Next.js. Conecta Supabase con `accessService`, propaga cookies refrescadas, limpia `searchParams` en `redirect` y los preserva en `rewrite`.
- **`lib/supabase/middleware.ts`**: Adaptador exclusivo de infraestructura. Refresca sesión con `supabase.auth.getUser()`, gestiona cookies y retorna `{ user, response }`. Cero lógica de negocio.

---

## 5. Clientes Supabase (`lib/supabase/`)
- `client.ts`: Navegador (`createBrowserClient`).
- `server.ts`: Servidor con cookies (`createServerClient`).
- `admin.ts`: Cliente elevado con `service_role` (`createAdminClient`).
- `middleware.ts`: Adaptador de sesión HTTP para el middleware.
- `database.types.ts`: Archivo 100% autogenerado por `pnpm codegen:types`; prohibido agregar tipos manuales propios aquí.
- `types.ts`: Alias `AppSupabaseClient = SupabaseClient<Database>` (separado de `database.types.ts` para no perderse al regenerar tipos).

---

## 6. Pruebas y Metodología (TDD)
- **Un archivo de pruebas por slice:** `<modulo>.actions.test.ts` / `<modulo>.service.test.ts` valida el comportamiento público de la unidad al nivel más alto práctico.
- **Ciclo TDD:** Test en rojo comprobado → Código mínimo → Test en verde comprobado.
- **Principio de Caja Negra:** Los tests solo interactúan a través de la interfaz pública (inputs/outputs y estado observable). Prohibido espiar consultas internas del SDK (`toHaveBeenCalled` sobre `.from/.select`) o acoplar tests a frases literales completas propensas a cambios de redacción (preferir `DomainError.code`, palabras clave con `stringMatching` y estados ARIA como `toBeInvalid()`).
- **Valores esperados independientes:** El valor esperado proviene de la especificación o criterio de aceptación, nunca calculado con la misma lógica del código bajo prueba.
- **Comandos de ejecución:**
  - `pnpm test`: Suite completa de aplicación (`backend` + `frontend`, excluye `supabase/tests/**`).
  - `pnpm test:back`: Solo proyecto `backend` (ideal para TDD rápido de acciones, servicios, rutas y schemas).
  - `pnpm test:ui`: Solo proyecto `frontend` (componentes React en JSDOM).
  - `pnpm test:db`: Suite SQL/triggers/RLS sobre PGlite (`vitest.db.config.mts`, corre en CI y al modificar migraciones o políticas SQL).
- **Frontera de mocks e infraestructura (`test/`):**
  - `vitest.config.mts` limpia mocks (`clearMocks`) y variables de entorno (`unstubEnvs`) automáticamente; no agregar `beforeEach(() => vi.clearAllMocks())`.
  - **`test/setup.backend.ts`:** Mockea únicamente librerías/SDKs externos (`@supabase/ssr`, `@supabase/supabase-js`, `next/headers`, `next/navigation`) para que `safe-action.ts`, `proxy.ts` y `lib/supabase/*` corran reales. Prohibido declarar `vi.mock` sobre `@/lib/supabase/*` o `next/navigation` en los tests.
  - **Actions (`*.actions.test.ts`):** Usar `setupActionTest({ session, seed, authUsers, rpcs })` y `expectRedirect(promise, destination)` (`test/action-harness.ts`), respaldados por `createFakeSupabase` (`test/supabase-fake.ts`, `seed` tipado contra `Database`, simulación de fallos con `fake.failOnce(...)` y verificación de mutaciones por estado en `fake.db` / `fake.auth`).
  - **Schemas y Rutas (`*.schemas.test.ts`, `*.routes.test.ts`):** Usar tablas `it.each`, helpers locales de evaluación de ruta y `expectFieldError(schema, input, field)` (`test/zod-helper.ts`).
  - **UI (`*.test.tsx`):** Usar matchers de `@testing-library/jest-dom` (`toBeInTheDocument`, `toBeInvalid`, `toBeDisabled`, `toHaveValue`) y `role="alert"`. `test/setup.frontend.ts` provee un stub global ligero para `@phosphor-icons/react` y `vitest.config.mts` pre-empaqueta dependencias pesadas (`react-aria-components`, React) vía `deps.optimizer.client`.
- **Guardián SQL sin Docker (`supabase/tests/`):**
  - `supabase/tests/database.test.ts` y `pglite-harness.ts` levantan PostgreSQL real en WASM aplicando `supabase/migrations/*.sql` y verificando constraints, vistas, triggers, RPCs y políticas RLS por rol usando `withRollback`, `seedAuthAndProfile`, `authenticateAs` y `expectSqlError` (con `SAVEPOINT` para no abortar la transacción).

---

## 7. Esquemas Compartidos (`lib/schemas/`)
- **`lib/schemas/pagination.schemas.ts`**:
  - `paginationParamsSchema`: Esquema Zod estándar para solicitudes paginadas (`pagina >= 1` por defecto `1`, `limite` entre 1 y 100 por defecto `10`, con coacción numérica desde `searchParams` o formularios), `PaginationParams` y `PaginatedResult<T>`.
  - **Regla DRY:** Todas las Server Actions, servicios y tablas paginadas deben reutilizar o extender `paginationParamsSchema.extend({ ... })`.
- **`lib/schemas/usuario.schemas.ts`**: `perfilBaseSchema` compartido para datos personales e identidad (reutilizable entre vinculación de personal e inscripción de estudiantes).
- **`lib/schemas/geografia.schemas.ts`**: `paisSchema`, `municipioColombiaSchema` y catálogo `DEPARTAMENTOS_COLOMBIA`.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
