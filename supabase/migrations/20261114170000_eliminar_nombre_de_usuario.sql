-- ==============================================================================
-- MIGRACIÓN: Eliminar columna redundante 'nombre_de_usuario' de public.usuario
--            y blindar vista_personal contra acceso no autorizado
-- PROYECTO: SIGA-LT
-- ==============================================================================

-- 1. Eliminar la vista dependiente en cascada para permitir remover la columna
DROP VIEW IF EXISTS public.vista_personal CASCADE;

-- 2. Eliminar columna nombre_de_usuario de public.usuario
ALTER TABLE public.usuario DROP COLUMN IF EXISTS nombre_de_usuario CASCADE;

-- 3. Recrear la vista consolidada de personal con security_invoker = true
CREATE VIEW public.vista_personal
WITH (security_invoker = true) AS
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

-- 4. Blindaje PostgREST: Revocar acceso a la API pública y permitir solo al backend (service_role)
REVOKE ALL ON public.vista_personal FROM anon, authenticated;
GRANT SELECT ON public.vista_personal TO service_role;
