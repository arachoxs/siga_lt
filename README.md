# SIGA-LT — Sistema Integral de Gestión Académica del Centro Cultural Lucy Tejada

Plataforma web integral diseñada para modernizar, centralizar y automatizar la gestión académica y administrativa del **Centro Cultural Lucy Tejada (CCLT)** en Pereira.

El sistema administra la oferta formativa de sus programas culturales —**Laboratorio de Artes Visuales, Danza, Teatro, Cuerdas Pulsadas, Cuerdas Sinfónicas, Banda Músico Marcial y Coros**— bajo un modelo de control de acceso basado en roles (**RBAC**).

---

## Stack Tecnológico

- **Framework y UI:** [Next.js 16](https://nextjs.org) (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS v4, [shadcn/ui](https://ui.shadcn.com) (`aria-luma`), `react-aria-components`, `@phosphor-icons/react`, `sonner` y `next-themes`.
- **Validación y Manejo de Errores:** Zod v4, errores de dominio (`lib/errors.ts`) y wrappers tipados para Server Actions (`lib/safe-action.ts`).
- **Base de Datos y Autenticación:** [Supabase](https://supabase.com) (`@supabase/ssr`, `@supabase/supabase-js`) sobre PostgreSQL con Row Level Security (**RLS**), triggers y funciones RPC en `supabase/migrations/`.
- **Pruebas Automatizadas:** Vitest 5 (proyectos `frontend` en JSDOM con Testing Library y `backend` en Node) y pruebas de esquema/RLS en memoria sin Docker con [`@electric-sql/pglite`](https://pglite.dev/).
- **Despliegue:** Cloudflare Workers mediante `@opennextjs/cloudflare` y `wrangler`.
- **Gestor de Paquetes:** `pnpm` (`pnpm@12.16.1`).

---

## Roles del Sistema

1. **Superadministrador (`SUPERADMINISTRADOR`):** Aprovisionamiento, actualización y desactivación de cuentas de personal administrativo y educadores, además de supervisión de la bitácora de auditoría.
2. **Personal Administrativo (`ADMINISTRATIVO`):** Configuración de oferta académica (programas, grupos, horarios, salones, cupos, docentes e indicadores), consultas avanzadas, exportación de reportes y visualización de dashboards.
3. **Educador (`EDUCADOR`):** Gestión de asistencia y evaluación cualitativa por indicadores de desempeño sobre sus grupos asignados.
4. **Estudiante (`ESTUDIANTE`):** Registro en línea (con consentimiento de tratamiento de datos según Ley 1581 de 2012), inscripción con validación de cupos y consulta de matrícula, horarios y avance académico.

---

## Módulos y Rutas Implementadas

La lógica de negocio se organiza por dominio en `features/`:

| Módulo | Responsabilidad | Rutas principales |
| :--- | :--- | :--- |
| `features/access` | Evaluación pura de políticas de acceso, RBAC y redirecciones/rewrites (`proxy.ts`) | `/panel` (rewrite por rol) |
| `features/auth` | Inicio de sesión, callback OAuth/PKCE y activación de cuenta con cambio obligatorio de contraseña | `/login`, `/auth/callback`, `/activar-cuenta` |
| `features/personal` | Aprovisionamiento, listado, edición y desactivación de personal administrativo y educadores | `/panel-admin/personal` |
| `features/programas` | Administración de programas académicos y oferta base | `/panel-admin/programas` |
| `features/auditoria` | Consulta paginada y detalle de registros de auditoría | `/panel-admin/auditoria` |

> **Generación de rutas:** Cada módulo declara sus políticas en `*.routes.ts`. El script `pnpm codegen:routes` (`lib/routes/routes.generator.ts`) escanea estos archivos y genera `lib/routes/routes.generated.ts`, ejecutándose automáticamente antes de `dev` y `build`.

---

## Estructura del Proyecto

```text
siga_lt/
├── app/                        # Rutas App Router ((auth), (admin)/panel-admin, layout y estilos)
├── components/                 # Componentes de UI por módulo y primitivos shadcn/ui (components/ui/)
├── docs/                       # Especificación funcional, modelo de BD/RLS y backlog
├── features/                   # Módulos de dominio (*.schemas.ts, *.routes.ts, *.service.ts, *.actions.ts)
├── lib/
│   ├── data/                   # Catálogos estáticos (países y municipios de Colombia)
│   ├── routes/                 # Generador y registro autogenerado de políticas de ruta
│   ├── schemas/                # Esquemas Zod compartidos (paginación, usuario, geografía)
│   ├── supabase/               # Clientes (client, server, admin, middleware) y tipos autogenerados
│   ├── errors.ts               # DomainError para reglas de negocio
│   └── safe-action.ts          # createBaseAction, createAction y createAdminAction
├── supabase/
│   ├── migrations/             # Migraciones SQL incrementales (esquema, RLS, vistas, RPCs, auditoría)
│   ├── templates/              # Plantillas de correo (p. ej. invite_user.html)
│   └── tests/                  # Suite de pruebas SQL/RLS sobre PGlite
├── test/                       # Harness de acciones, fake de Supabase y utilidades de test
├── proxy.ts                    # Proxy HTTP de autenticación y control de acceso por ruta
├── vitest.config.mts           # Configuración de pruebas frontend y backend
├── vitest.db.config.mts        # Configuración de pruebas de base de datos (PGlite)
├── wrangler.jsonc              # Configuración de Cloudflare Workers / OpenNext
└── AGENTS.md                   # Convenciones arquitectónicas y reglas de desarrollo
```

---

## Puesta en Marcha Local

### Requisitos previos

- **Node.js** (v22.6+ requerido por `--experimental-strip-types` en `codegen:routes`)
- **pnpm** (`corepack enable` o instalación global de `pnpm`)
- **Supabase CLI** (opcional en desarrollo diario; necesario para `codegen:types` o gestión de migraciones remotas)

### 1. Instalar dependencias

```bash
pnpm install
```

### 2. Configurar variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto con las credenciales de tu proyecto Supabase y la URL base de la aplicación:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<tu-proyecto>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<tu-publishable-or-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<tu-service-role-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> Para vistas previas locales con Cloudflare Workers (`pnpm preview`), también puedes definir las variables privadas en `.dev.vars` junto con la configuración pública en `wrangler.jsonc`.

### 3. Iniciar el servidor de desarrollo

```bash
pnpm dev
```

El comando ejecuta automáticamente `pnpm codegen:routes` (`predev`) y levanta la aplicación en [http://localhost:3000](http://localhost:3000).

---

## Scripts Disponibles

| Script | Descripción |
| :--- | :--- |
| `pnpm dev` | Regenera las políticas de rutas y ejecuta el servidor de desarrollo de Next.js |
| `pnpm build` | Regenera las políticas de rutas y compila la aplicación para producción |
| `pnpm start` | Inicia el servidor de producción de Next.js |
| `pnpm lint` | Ejecuta ESLint sobre el proyecto |
| `pnpm typecheck` | Verifica tipos de TypeScript (`tsc --noEmit`) |
| `pnpm test` | Ejecuta las pruebas unitarias e integración (`frontend` + `backend`) en Vitest |
| `pnpm test:ui` | Ejecuta únicamente las pruebas de componentes en JSDOM (`**/*.test.tsx`) |
| `pnpm test:back` | Ejecuta únicamente las pruebas de lógica y acciones en Node (`**/*.test.ts`) |
| `pnpm test:db` | Ejecuta las pruebas SQL/RLS de `supabase/tests/` usando PGlite en memoria |
| `pnpm codegen:routes` | Genera `lib/routes/routes.generated.ts` a partir de `features/**/*.routes.ts` |
| `pnpm codegen:types` | Genera `lib/supabase/database.types.ts` desde el proyecto remoto vinculado con `supabase link` |
| `pnpm preview` | Compila y previsualiza localmente con `@opennextjs/cloudflare` |
| `pnpm deploy` | Compila y despliega en Cloudflare Workers |
| `pnpm cf-typegen` | Genera `cloudflare-env.d.ts` a partir de `wrangler.jsonc` |

---

## Documentación de Referencia

- [Contexto del Sistema](docs/contexto_de_sistema_siga_lt.md) — Visión, roles, características (`CAR-01` a `CAR-13`), dashboards, RNF, roadmap y exclusiones de alcance.
- [Arquitectura de Base de Datos y RLS](docs/arquitectura_base_de_datos_y_rls.md) — Diseño de tablas, políticas de seguridad y modelo de datos.
- [Backlog de Historias de Usuario](docs/backlog_historias_de_usuario.md) — Historias de usuario y criterios de aceptación.
- [Reglas Técnicas y Arquitectura](AGENTS.md) — Convenciones de módulos, Server Actions, manejo de errores y lineamientos TDD.

---

## Equipo de Desarrollo

Desarrollado por **arachoxs** y **vor7ex** para el Centro Cultural Lucy Tejada.
