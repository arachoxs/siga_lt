import fs from 'node:fs'
import path from 'node:path'
import { expect } from 'vitest'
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

export async function createMigratedTestDb(): Promise<PGlite> {
  const pg = await PGlite.create({
    extensions: { pgcrypto },
  })

  await pg.exec(SUPABASE_AUTH_BOOTSTRAP_SQL)

  const migrationsDir = path.resolve(process.cwd(), 'supabase/migrations')
  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort()

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
    await pg.exec(sql)
  }

  await pg.exec(`
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated, service_role;
    GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;
  `)

  return pg
}

export async function withRollback(
  pg: PGlite,
  fn: (tx: Transaction) => Promise<void>
): Promise<void> {
  await pg.transaction(async (tx) => {
    try {
      await fn(tx)
    } finally {
      await tx.rollback()
    }
  })
}

export async function seedAuthAndProfile(
  tx: Transaction,
  params: {
    id: string
    email: string
    username: string
    documento: string
    rol: RolUsuario
    activo?: boolean
    primer_ingreso?: boolean
  }
) {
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
      id_usuario, nombre_de_usuario, tipo_documento, numero_documento,
      nombre, apellidos, fecha_nacimiento, genero, pais_origen, ciudad_origen
    ) VALUES ($1, $2, 'CC', $3, 'Nombre', 'Apellido', '1995-05-10', 'OTRO', 'Colombia', 'Pereira')`,
    [params.id, params.username, params.documento]
  )
}

export async function authenticateAs(
  tx: Transaction,
  params: {
    id: string
    rol: RolUsuario
    activo?: boolean
  }
) {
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
) {
  await tx.exec('SAVEPOINT sp_expect_err;')
  try {
    await expect(tx.query(sql, params)).rejects.toThrow(pattern)
  } finally {
    await tx.exec('ROLLBACK TO SAVEPOINT sp_expect_err;')
    await tx.exec('RELEASE SAVEPOINT sp_expect_err;')
  }
}
