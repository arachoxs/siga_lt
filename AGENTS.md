# Guía de Arquitectura y Decisiones Técnicas (SIGA-LT)

Documento de referencia sobre los estándares y decisiones técnicas implementadas actualmente en el código base.

---

## 1. Stack Base Implementado
- **Framework:** Next.js (App Router, React 19).
- **Estilos y Componentes:** Tailwind CSS v4, shadcn UI, react-aria-components.
- **Base de Datos y Auth:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`), PostgreSQL con RLS en `supabase/migrations/`.
- **Validación:** Zod.
- **Testing:** Vitest con entorno JSDOM.

---

## 2. Manejo de Errores y Pipeline de Acciones

### `lib/errors.ts`
- Clase `DomainError(message, code)` para errores de lógica de negocio o fallas controladas de servicios. Desacoplada de cualquier framework web.

### `lib/safe-action.ts`
- Contrato tipado `ActionResponse<T>`.
- Función de orden superior `createAction({ schema, handler })`:
  1. Normaliza `FormData` u objetos planos.
  2. Valida la entrada con el esquema Zod y retorna `fieldErrors` tipados.
  3. Ejecuta el handler inyectándole el input validado.
  4. Relanzamiento de excepciones de redirección de Next.js (`NEXT_REDIRECT`).
  5. Mapea `DomainError` al mensaje visible en `ActionError`.
  6. Oculta excepciones no controladas bajo un mensaje genérico de servidor.

---

## 3. Estructura de Módulos (`features/<modulo>/`)

Las operaciones de backend se organizan bajo `features/` separando responsabilidades:

- **`<modulo>.schemas.ts`:**
  - Schemas Zod y tipos TypeScript inferidos (`z.infer`).
  - Isomórfico (usable en cliente y servidor).
- **`<modulo>.service.ts`:**
  - Casos de uso y reglas de negocio puras.
  - Recibe el cliente de Supabase inyectado como parámetro.
  - Cero dependencias de Next.js (`cookies`, `FormData`, `redirect`).
  - Lanza `DomainError` ante fallos de autenticación o reglas de negocio.
- **`<modulo>.actions.ts`:**
  - Capa de transporte con directiva `'use server'`.
  - Resuelve el cliente de Supabase de sesión (`createClient()`).
  - Delega la lógica de negocio al servicio.
  - Orquesta redirecciones web (`redirect('/')`).

---

## 4. Clientes de Supabase (`lib/supabase/`)
- `client.ts`: Cliente para el navegador (`createBrowserClient`).
- `server.ts`: Cliente de servidor con gestión de cookies (`createServerClient`).
- `middleware.ts`: Manejo y actualización de sesión HTTP.

---

## 5. Pruebas y Metodología (TDD)
- **Un archivo de pruebas por slice:** `<modulo>.actions.test.ts` valida el flujo completo (validación Zod + invocación del servicio + error mapping + redirección).
- **Ciclo TDD:** Test en rojo comprobado → Código mínimo → Test en verde comprobado.
