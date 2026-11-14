import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { expect, beforeAll } from 'vitest'
import { PGlite, type Transaction } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import type { RolUsuario } from '@/features/access/access.schemas'

const SUPABASE_AUTH_BOOTSTRAP_SQL = `
  DO $$ BEGIN
    CREATE ROLE anon NOLOGIN;
    CREATE ROLE authenticated NOLOGIN;
    CREATE ROLE service_role NOLOGIN BYPASSRLS;
    CREATE ROLE supabase_admin NOLOGIN SUPERUSER;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  CREATE SCHEMA IF NOT EXISTS extensions;
  CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
  GRANT USAGE ON SCHEMA extensions TO public, anon, authenticated, service_role;

  CREATE SCHEMA IF NOT EXISTS auth;
  GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;

  CREATE TABLE IF NOT EXISTS auth.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    instance_id UUID,
    email TEXT UNIQUE,
    encrypted_password TEXT,
    email_confirmed_at TIMESTAMPTZ,
    raw_app_meta_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    raw_user_meta_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    aud VARCHAR(255),
    role VARCHAR(255),
    is_sso_user BOOLEAN DEFAULT false,
    confirmation_token VARCHAR(255) DEFAULT '',
    recovery_token VARCHAR(255) DEFAULT '',
    email_change_token_new VARCHAR(255) DEFAULT '',
    email_change_token_current VARCHAR(255) DEFAULT '',
    email_change VARCHAR(255) DEFAULT '',
    phone_change VARCHAR(255) DEFAULT '',
    phone_change_token VARCHAR(255) DEFAULT '',
    reauthentication_token VARCHAR(255) DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS auth.identities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    identity_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    provider TEXT NOT NULL,
    provider_id TEXT,
    last_sign_in_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
  );

  CREATE OR REPLACE FUNCTION auth.jwt()
  RETURNS jsonb
  LANGUAGE sql STABLE
  AS $$
    SELECT COALESCE(
      NULLIF(current_setting('request.jwt.claims', true), ''),
      '{}'
    )::jsonb;
  $$;

  CREATE OR REPLACE FUNCTION auth.uid()
  RETURNS uuid
  LANGUAGE sql STABLE
  AS $$
    SELECT COALESCE(
      NULLIF(current_setting('request.jwt.claim.sub', true), ''),
      (auth.jwt() ->> 'sub')
    )::uuid;
  $$;

  GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated, service_role;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT SELECT ON TABLES TO anon;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO authenticated, service_role;
  GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA auth TO anon, authenticated, service_role;
`

export const TEST_USERS = Object.freeze({
  EDUCADOR_1: '11111111-1111-4111-8111-111111111111',
  EDUCADOR_2: '22222222-2222-4222-8222-222222222222',
  ESTUDIANTE_1: '33333333-3333-4333-8333-333333333333',
  ESTUDIANTE_2: '44444444-4444-4444-8444-444444444444',
  ADMIN_1: '55555555-5555-4555-8555-555555555555',
  SUPERADMIN_1: '66666666-6666-4666-8666-666666666666',
} as const)

export type TestUsers = typeof TEST_USERS

export interface SeedAuthAndProfileParams {
  id: string
  email: string
  username?: string
  documento: string
  rol: RolUsuario
  activo?: boolean
  primer_ingreso?: boolean
}

export interface AuthenticateAsParams {
  id: string
  rol: RolUsuario
  activo?: boolean
}

interface MigrationBundle {
  schemaHash: string
  sqlFiles: readonly string[]
}

interface SharedDbCache {
  schemaHash: string
  promise: Promise<PGlite>
}

export interface TestDbHandle {
  getDb: () => PGlite
  withTx: <T = void>(fn: (tx: Transaction) => Promise<T>) => Promise<T>
}

const SHARED_DB_SYMBOL = Symbol.for('siga.test.pglite.shared')

type GlobalWithSharedDb = typeof globalThis & {
  [SHARED_DB_SYMBOL]?: SharedDbCache
}

function readMigrationBundle(): MigrationBundle {
  const migrationsDir = path.resolve(import.meta.dirname, '../migrations')
  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort()

  const hasher = crypto.createHash('sha256').update(SUPABASE_AUTH_BOOTSTRAP_SQL)
  const sqlFiles = files.map((file) => {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
    hasher.update(file).update(sql)
    return sql
  })

  return {
    schemaHash: hasher.digest('hex'),
    sqlFiles,
  }
}

export async function createMigratedTestDb(
  sqlFiles: readonly string[] = readMigrationBundle().sqlFiles
): Promise<PGlite> {
  const pg = await PGlite.create({
    extensions: { pgcrypto },
  })

  try {
    await pg.exec(SUPABASE_AUTH_BOOTSTRAP_SQL)
    for (const sql of sqlFiles) {
      await pg.exec(sql)
    }
    return pg
  } catch (error) {
    await pg.close().catch(() => undefined)
    throw error
  }
}

export async function withRollback<T = void>(
  pg: PGlite,
  fn: (tx: Transaction) => Promise<T>
): Promise<T> {
  return await pg.transaction(async (tx) => {
    try {
      return await fn(tx)
    } finally {
      if (!tx.closed) {
        await tx.rollback()
      }
    }
  })
}

export async function getSharedTestDb(): Promise<PGlite> {
  const g = globalThis as GlobalWithSharedDb
  const { schemaHash, sqlFiles } = readMigrationBundle()
  const cached = g[SHARED_DB_SYMBOL]

  if (cached && cached.schemaHash === schemaHash) {
    return await cached.promise
  }

  if (cached) {
    g[SHARED_DB_SYMBOL] = undefined
    const stalePg = await cached.promise.catch(() => null)
    await stalePg?.close().catch(() => undefined)
  }

  const promise = createMigratedTestDb(sqlFiles).catch((error) => {
    if (g[SHARED_DB_SYMBOL]?.promise === promise) {
      g[SHARED_DB_SYMBOL] = undefined
    }
    throw error
  })

  g[SHARED_DB_SYMBOL] = { schemaHash, promise }
  return await promise
}

export async function closeSharedTestDb(): Promise<void> {
  const g = globalThis as GlobalWithSharedDb
  const cached = g[SHARED_DB_SYMBOL]
  if (!cached) return

  g[SHARED_DB_SYMBOL] = undefined
  const pg = await cached.promise.catch(() => null)
  await pg?.close().catch(() => undefined)
}

process.once('beforeExit', () => {
  void closeSharedTestDb()
})

export function setupTestDb(): TestDbHandle {
  let pg: PGlite | undefined

  const ensureDb = (): PGlite => {
    if (!pg) {
      throw new Error(
        'setupTestDb(): PGlite no inicializado. Invoca withTx() o getDb() dentro de it() o beforeEach(), nunca en el cuerpo síncrono de describe().'
      )
    }
    return pg
  }

  beforeAll(async () => {
    pg = await getSharedTestDb()
  })

  return {
    getDb: ensureDb,
    withTx: <T = void>(fn: (tx: Transaction) => Promise<T>): Promise<T> =>
      withRollback(ensureDb(), fn),
  }
}

export async function seedAuthAndProfile(
  tx: Transaction,
  params: SeedAuthAndProfileParams
): Promise<void> {
  const appMeta = JSON.stringify({
    rol: params.rol,
    activo: params.activo ?? true,
    primer_ingreso: params.primer_ingreso ?? false,
  })

  await tx.query(
    `INSERT INTO auth.users (id, email, raw_app_meta_data) VALUES ($1, $2, $3::jsonb)`,
    [params.id, params.email, appMeta]
  )

  await tx.query(
    `INSERT INTO public.usuario (
      id_usuario, tipo_documento, numero_documento,
      nombre, apellidos, fecha_nacimiento, genero, pais_origen, ciudad_origen
    ) VALUES ($1, 'CC', $2, 'Nombre', 'Apellido', '1995-05-10', 'OTRO', 'Colombia', 'Pereira')`,
    [params.id, params.documento]
  )
}

export async function authenticateAs(
  tx: Transaction,
  params: AuthenticateAsParams
): Promise<void> {
  const claims = JSON.stringify({
    sub: params.id,
    role: 'authenticated',
    app_metadata: {
      rol: params.rol,
      activo: params.activo ?? true,
    },
  })

  await tx.exec('SET LOCAL ROLE authenticated;')
  await tx.query(`SELECT set_config('request.jwt.claims', $1, true)`, [claims])
  await tx.query(`SELECT set_config('request.jwt.claim.sub', $1, true)`, [params.id])
}

export async function expectSqlError(
  tx: Transaction,
  sql: string,
  params: unknown[] = [],
  pattern?: RegExp
): Promise<void> {
  await tx.exec('SAVEPOINT sp_expect_err;')
  try {
    await expect(tx.query(sql, params)).rejects.toThrow(pattern)
  } finally {
    await tx.exec('ROLLBACK TO SAVEPOINT sp_expect_err;')
    await tx.exec('RELEASE SAVEPOINT sp_expect_err;')
  }
}
