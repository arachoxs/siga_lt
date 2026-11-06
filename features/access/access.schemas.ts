export type RolUsuario = 'SUPERADMINISTRADOR' | 'ADMINISTRATIVO' | 'EDUCADOR' | 'ESTUDIANTE'

export interface AccessRequest {
  pathname: string
  isAuthenticated: boolean
  role?: RolUsuario | null
}

export type AccessDecision =
  | { action: 'allow' }
  | { action: 'redirect'; destination: string }
  | { action: 'rewrite'; destination: string }
