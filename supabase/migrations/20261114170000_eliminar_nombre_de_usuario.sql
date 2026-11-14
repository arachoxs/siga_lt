-- ==============================================================================
-- MIGRACIÓN: Eliminar columna redundante 'nombre_de_usuario' de public.usuario
-- PROYECTO: SIGA-LT
-- ==============================================================================

-- 1. Eliminar la vista dependiente en cascada para permitir remover la columna
DROP VIEW IF EXISTS public.vista_personal CASCADE;

-- 2. Eliminar columna nombre_de_usuario de public.usuario
ALTER TABLE public.usuario DROP COLUMN IF EXISTS nombre_de_usuario CASCADE;

-- 3. Recrear la vista consolidada de personal sin la columna nombre_de_usuario
CREATE VIEW public.vista_personal AS
SELECT 
    u.id_usuario,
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
