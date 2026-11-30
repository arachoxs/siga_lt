import type { User } from '@supabase/supabase-js'
import type { Database } from '@/lib/supabase/database.types'
import type { AppSupabaseClient } from '@/lib/supabase/types'

type PublicSchema = Database['public']
type Relations = PublicSchema['Tables'] & PublicSchema['Views']
type Functions = PublicSchema['Functions']

export type DatabaseSeed = {
  [K in keyof Relations]?: Partial<Relations[K]['Row']>[]
}

export type FakeOperationKey =
  | `${keyof Relations & string}.${'select' | 'insert' | 'update' | 'delete'}`
  | `rpc.${keyof Functions & string}`
  | `auth.${'getUser' | 'signInWithPassword' | 'verifyOtp' | 'updateUser' | 'signOut'}`
  | `auth.admin.${'inviteUserByEmail' | 'updateUserById' | 'deleteUser'}`

export interface FakeAuthUserSeed {
  id?: string
  email?: string
  password?: string
  otpToken?: string
  rol?: string | null
  activo?: boolean
  primer_ingreso?: boolean
  app_metadata?: Record<string, unknown>
  user_metadata?: Record<string, unknown>
}

interface StoredAuthUser {
  id: string
  email: string
  password: string
  otpToken?: string
  app_metadata: Record<string, unknown>
  user_metadata: Record<string, unknown>
  created_at: string
}

export interface FakeSupabaseOptions {
  seed?: DatabaseSeed
  authUsers?: FakeAuthUserSeed[]
  sessionUserId?: string | null
  rpcs?: Partial<Record<(keyof Functions & string) | (string & {}), (args?: unknown) => unknown>>
}

// Mapeo explícito de columnas autoincrementales (BIGINT GENERATED ALWAYS AS IDENTITY)
const IDENTITY_COLUMNS: Record<string, string> = {
  programa_academico: 'id_programa',
  direccion: 'id_direccion',
  indicador: 'id_indicador',
  grupo: 'id_grupo',
  matricula: 'id_matricula',
  clase: 'id_clase',
  nota: 'id_nota',
  registro_auditoria: 'id_auditoria',
}

type FakeError = { message: string }

function toUser(u: StoredAuthUser): User {
  return {
    id: u.id,
    email: u.email,
    aud: 'authenticated',
    role: 'authenticated',
    created_at: u.created_at,
    app_metadata: { ...u.app_metadata },
    user_metadata: { ...u.user_metadata },
  } as User
}

export function createFakeSupabase(options: FakeSupabaseOptions = {}) {
  const tables = new Map<string, Record<string, unknown>[]>()
  const failures = new Map<string, FakeError[]>()
  let userCounter = 0

  if (options.seed) {
    for (const [table, rows] of Object.entries(options.seed)) {
      if (rows) {
        tables.set(
          table,
          rows.map((r) => ({ ...r }))
        )
      }
    }
  }

  const getTable = (name: string): Record<string, unknown>[] => {
    if (!tables.has(name)) tables.set(name, [])
    return tables.get(name)!
  }

  const authUsers: StoredAuthUser[] = (options.authUsers ?? []).map((u, idx) => ({
    id: u.id ?? `auth-user-${idx + 1}`,
    email: u.email ?? `user${idx + 1}@siga.edu.co`,
    password: u.password ?? 'ValidPassword123!',
    otpToken: u.otpToken,
    created_at: '2026-01-01T00:00:00.000Z',
    app_metadata: {
      ...(u.rol !== undefined ? { rol: u.rol } : { rol: 'EDUCADOR' }),
      activo: u.activo ?? true,
      primer_ingreso: u.primer_ingreso ?? false,
      ...u.app_metadata,
    },
    user_metadata: { ...u.user_metadata },
  }))

  let currentSessionUserId: string | null = options.sessionUserId ?? null

  const consumeFailure = (key: string): FakeError | null => {
    const queue = failures.get(key)
    if (!queue || queue.length === 0) return null
    return queue.shift() ?? null
  }

  const failOnce = (
    operationKey: FakeOperationKey,
    error: FakeError = { message: `Simulated error on ${operationKey}` }
  ) => {
    const queue = failures.get(operationKey) ?? []
    queue.push(error)
    failures.set(operationKey, queue)
  }

  const dbProxy = new Proxy({} as { [K in keyof Relations]: Relations[K]['Row'][] }, {
    get(_target, prop: string) {
      return getTable(prop)
    },
  })

  const createQueryBuilder = (tableName: string) => {
    const filters: Array<(row: Record<string, unknown>) => boolean> = []
    let action: 'select' | 'insert' | 'update' | 'delete' = 'select'
    let insertPayload: Record<string, unknown>[] = []
    let updatePatch: Record<string, unknown> | null = null
    let orderCol: string | null = null
    let orderAsc = true
    let rangeFrom: number | null = null
    let rangeTo: number | null = null
    let selectCols: string | null = null
    let wantCount = false
    let mode: 'many' | 'single' | 'maybeSingle' = 'many'

    const projectRows = (rows: Record<string, unknown>[]) =>
      !selectCols || selectCols === '*'
        ? rows.map((r) => ({ ...r }))
        : rows.map((r) => {
            const cols = selectCols!.split(',').map((c) => c.trim())
            const obj: Record<string, unknown> = {}
            for (const c of cols) obj[c] = r[c]
            return obj
          })

    const formatResult = (rows: Record<string, unknown>[], totalCount: number) => {
      const projected = projectRows(rows)
      if (mode === 'maybeSingle') return { data: projected[0] ?? null, error: null }
      if (mode === 'single') {
        if (projected.length === 0) return { data: null, error: { message: 'No rows found' } }
        return { data: projected[0], error: null }
      }
      return { data: projected, count: wantCount ? totalCount : null, error: null }
    }

    const execute = () => {
      const err = consumeFailure(`${tableName}.${action}`)
      if (err) return { data: null, count: null, error: err }

      const target = getTable(tableName)

      if (action === 'insert') {
        const pkField = IDENTITY_COLUMNS[tableName]
        const inserted = insertPayload.map((item, idx) => {
          const row: Record<string, unknown> = { ...item }
          if (pkField && !(pkField in row)) {
            row[pkField] = target.length + idx + 1
          }
          return row
        })
        target.push(...inserted)
        return selectCols ? formatResult(inserted, inserted.length) : { data: inserted, error: null }
      }

      if (action === 'update') {
        const updated: Record<string, unknown>[] = []
        target.forEach((row) => {
          if (filters.every((fn) => fn(row))) {
            Object.assign(row, updatePatch)
            updated.push(row)
          }
        })
        return selectCols ? formatResult(updated, updated.length) : { data: null, error: null }
      }

      if (action === 'delete') {
        const remaining: Record<string, unknown>[] = []
        const deleted: Record<string, unknown>[] = []
        for (const row of target) {
          if (filters.every((fn) => fn(row))) deleted.push(row)
          else remaining.push(row)
        }
        tables.set(tableName, remaining)
        return selectCols ? formatResult(deleted, deleted.length) : { data: null, error: null }
      }

      let rows = target.filter((row) => filters.every((fn) => fn(row)))
      const totalCount = rows.length

      if (orderCol) {
        const col = orderCol
        rows = [...rows].sort((a, b) => {
          const va = a[col] as string | number
          const vb = b[col] as string | number
          if (va === vb) return 0
          return (va < vb ? -1 : 1) * (orderAsc ? 1 : -1)
        })
      }

      if (rangeFrom !== null && rangeTo !== null) {
        rows = rows.slice(rangeFrom, rangeTo + 1)
      }

      return formatResult(rows, totalCount)
    }

    const builder = {
      select(columns = '*', opts?: { count?: 'exact' }) {
        selectCols = columns
        wantCount = opts?.count === 'exact'
        return builder
      },
      insert(payload: Record<string, unknown> | Record<string, unknown>[]) {
        action = 'insert'
        insertPayload = Array.isArray(payload) ? payload : [payload]
        return builder
      },
      update(patch: Record<string, unknown>) {
        action = 'update'
        updatePatch = patch
        return builder
      },
      delete() {
        action = 'delete'
        return builder
      },
      eq(col: string, val: unknown) {
        filters.push((row) => row[col] === val)
        return builder
      },
      in(col: string, vals: unknown[]) {
        filters.push((row) => vals.includes(row[col]))
        return builder
      },
      order(col: string, opts?: { ascending?: boolean }) {
        orderCol = col
        orderAsc = opts?.ascending ?? true
        return builder
      },
      range(from: number, to: number) {
        rangeFrom = from
        rangeTo = to
        return builder
      },
      maybeSingle() {
        mode = 'maybeSingle'
        return Promise.resolve(execute())
      },
      single() {
        mode = 'single'
        return Promise.resolve(execute())
      },
      then<TResult>(onfulfilled?: (value: ReturnType<typeof execute>) => TResult | PromiseLike<TResult>) {
        return Promise.resolve(execute()).then(onfulfilled)
      },
    }

    return builder
  }

  const client = {
    from: (table: string) => createQueryBuilder(table),
    rpc: async (fnName: string, args?: unknown) => {
      const err = consumeFailure(`rpc.${fnName}`)
      if (err) return { data: null, error: err }
      const custom = options.rpcs?.[fnName as keyof Functions & string]
      if (custom) {
        return { data: await custom(args), error: null }
      }
      return { data: null, error: null }
    },
    auth: {
      getUser: async () => {
        const err = consumeFailure('auth.getUser')
        if (err) return { data: { user: null }, error: err }
        const found = authUsers.find((u) => u.id === currentSessionUserId)
        return { data: { user: found ? toUser(found) : null }, error: null }
      },
      signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
        const err = consumeFailure('auth.signInWithPassword')
        if (err) return { data: { user: null, session: null }, error: err }
        const found = authUsers.find((u) => u.email === email && u.password === password)
        if (!found) {
          return { data: { user: null, session: null }, error: { message: 'Invalid login credentials' } }
        }
        currentSessionUserId = found.id
        return { data: { user: toUser(found), session: { access_token: 'fake-jwt' } }, error: null }
      },
      verifyOtp: async ({ token_hash }: { token_hash: string }) => {
        const err = consumeFailure('auth.verifyOtp')
        if (err) return { data: { user: null, session: null }, error: err }
        const found = authUsers.find((u) => (u.otpToken ?? u.id) === token_hash)
        if (!found) {
          return { data: { user: null, session: null }, error: { message: 'Token has expired or is invalid' } }
        }
        currentSessionUserId = found.id
        return { data: { user: toUser(found), session: { access_token: 'fake-jwt' } }, error: null }
      },
      updateUser: async ({ password }: { password?: string }) => {
        const err = consumeFailure('auth.updateUser')
        if (err) return { data: { user: null }, error: err }
        const found = authUsers.find((u) => u.id === currentSessionUserId)
        if (!found) return { data: { user: null }, error: { message: 'No session' } }
        if (password) found.password = password
        return { data: { user: toUser(found) }, error: null }
      },
      signOut: async () => {
        const err = consumeFailure('auth.signOut')
        if (err) return { error: err }
        currentSessionUserId = null
        return { error: null }
      },
      admin: {
        inviteUserByEmail: async (email: string, opts?: { data?: Record<string, unknown> }) => {
          const err = consumeFailure('auth.admin.inviteUserByEmail')
          if (err) return { data: { user: null }, error: err }
          if (authUsers.some((u) => u.email === email)) {
            return {
              data: { user: null },
              error: { message: 'A user with this email address has already been registered' },
            }
          }
          userCounter += 1
          const newUser: StoredAuthUser = {
            id: `00000000-0000-4000-8000-${String(userCounter).padStart(12, '0')}`,
            email,
            password: '',
            created_at: new Date().toISOString(),
            app_metadata: {},
            user_metadata: opts?.data ?? {},
          }
          authUsers.push(newUser)
          return { data: { user: toUser(newUser) }, error: null }
        },
        updateUserById: async (id: string, attrs: { app_metadata?: Record<string, unknown> }) => {
          const err = consumeFailure('auth.admin.updateUserById')
          if (err) return { data: { user: null }, error: err }
          const found = authUsers.find((u) => u.id === id)
          if (!found) return { data: { user: null }, error: { message: 'User not found' } }
          if (attrs.app_metadata) {
            found.app_metadata = { ...found.app_metadata, ...attrs.app_metadata }
          }
          return { data: { user: toUser(found) }, error: null }
        },
        deleteUser: async (id: string) => {
          const err = consumeFailure('auth.admin.deleteUser')
          if (err) return { data: { user: null }, error: err }
          const idx = authUsers.findIndex((u) => u.id === id)
          if (idx !== -1) authUsers.splice(idx, 1)
          return { data: { user: {} }, error: null }
        },
      },
    },
  } as unknown as AppSupabaseClient

  return {
    client,
    db: dbProxy,
    failOnce,
    auth: {
      findUser: (id: string) => authUsers.find((u) => u.id === id),
      allUsers: () => authUsers.map(toUser),
    },
  }
}
