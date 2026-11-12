-- ==============================================================================
-- MIGRACIÓN: Mover 'activo' a auth.users.raw_app_meta_data (SSOT)
-- PROYECTO: SIGA-LT
-- ==============================================================================

-- 1. BACKFILL: Asegurar que todos los usuarios existentes tengan 'activo: true' en raw_app_meta_data
UPDATE auth.users
SET raw_app_meta_data = jsonb_set(
    COALESCE(raw_app_meta_data, '{}'::jsonb),
    '{activo}',
    'true'::jsonb,
    true
)
WHERE (raw_app_meta_data -> 'activo') IS NULL;

-- 2. VISTA: Actualizar vista_personal proyectando 'activo' desde auth.users.raw_app_meta_data
CREATE OR REPLACE VIEW public.vista_personal AS
SELECT 
    u.id_usuario,
    u.nombre_de_usuario,
    u.tipo_documento,
    u.numero_documento,
    u.nombre,
    u.apellidos,
    au.email,
    (au.raw_app_meta_data ->> 'rol')::text AS rol,
    coalesce((au.raw_app_meta_data ->> 'activo')::boolean, true) AS activo,
    au.created_at
FROM public.usuario u
INNER JOIN auth.users au ON u.id_usuario = au.id
WHERE (au.raw_app_meta_data ->> 'rol') IN ('ADMINISTRATIVO', 'EDUCADOR');

-- 3. TRIGGER: Actualizar proteger_columnas_actualizacion retirando la validación de NEW.activo
CREATE OR REPLACE FUNCTION public.proteger_columnas_actualizacion()
RETURNS trigger
SET search_path = public
AS $$
DECLARE
  v_current_role text := current_user;
  v_jwt_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'rol', '');
BEGIN
  -- 1. Dejar pasar conexiones internas del motor (SQL Editor, migraciones, service_role de createAdminClient)
  IF v_current_role IN ('postgres', 'supabase_admin', 'service_role')
     OR (auth.jwt() ->> 'role') = 'service_role' THEN
    RETURN NEW;
  END IF;

  -- 2. Reglas para public.usuario (sin NEW.activo porque ahora vive en auth.users)
  IF TG_TABLE_NAME = 'usuario' THEN
    IF v_jwt_role <> 'SUPERADMINISTRADOR' THEN
      IF NEW.id_usuario IS DISTINCT FROM OLD.id_usuario
         OR NEW.numero_documento IS DISTINCT FROM OLD.numero_documento
         OR NEW.tipo_documento IS DISTINCT FROM OLD.tipo_documento THEN
        RAISE EXCEPTION 'No tiene permisos para modificar campos administrativos o de identidad.';
      END IF;
    END IF;
  END IF;

  -- 3. Reglas para public.matricula
  IF TG_TABLE_NAME = 'matricula' THEN
    IF v_jwt_role NOT IN ('SUPERADMINISTRADOR', 'ADMINISTRATIVO') THEN
      IF NEW.id_matricula IS DISTINCT FROM OLD.id_matricula
         OR NEW.id_estudiante IS DISTINCT FROM OLD.id_estudiante
         OR NEW.id_grupo IS DISTINCT FROM OLD.id_grupo
         OR NEW.fecha_inscripcion IS DISTINCT FROM OLD.fecha_inscripcion
         OR (OLD.fecha_desercion IS NOT NULL AND NEW.fecha_desercion IS DISTINCT FROM OLD.fecha_desercion) THEN
        RAISE EXCEPTION 'No tiene permisos para modificar los datos de la matrícula.';
      END IF;

      -- Asignar automáticamente la fecha oficial colombiana al registrar la deserción
      IF OLD.fecha_desercion IS NULL AND NEW.fecha_desercion IS NOT NULL THEN
        NEW.fecha_desercion := (now() AT TIME ZONE 'America/Bogota')::date;
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. RLS: Actualizar usuario_update_policy para validar activo en app_metadata del JWT
DROP POLICY IF EXISTS "usuario_update_policy" ON public.usuario;
CREATE POLICY "usuario_update_policy"
ON public.usuario
FOR UPDATE
TO authenticated
USING (
  (SELECT public.is_superadmin())
  OR (id_usuario = (SELECT auth.uid()) AND coalesce((auth.jwt() -> 'app_metadata' ->> 'activo')::boolean, true) = true)
)
WITH CHECK (
  (SELECT public.is_superadmin())
  OR (id_usuario = (SELECT auth.uid()) AND coalesce((auth.jwt() -> 'app_metadata' ->> 'activo')::boolean, true) = true)
);

-- 5. TABLA: Eliminar la columna 'activo' de public.usuario
ALTER TABLE public.usuario DROP COLUMN IF EXISTS activo;
