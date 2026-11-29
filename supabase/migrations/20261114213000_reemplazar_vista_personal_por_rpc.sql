-- ==============================================================================
-- MIGRACIÓN: Reemplazar public.vista_personal por RPC SECURITY DEFINER obtener_personal
-- PROYECTO: SIGA-LT
-- ==============================================================================

-- 1. Eliminar la vista anterior (evita errores 42501 en PostgREST y alertas 0002/0010)
DROP VIEW IF EXISTS public.vista_personal;

-- 2. Crear función RPC paginada con CTE que devuelve (items jsonb, total_count integer)
CREATE OR REPLACE FUNCTION public.obtener_personal(
    p_limite integer DEFAULT 10,
    p_offset integer DEFAULT 0
)
RETURNS TABLE (
    items jsonb,
    total_count integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    WITH personal_filtrado AS (
        SELECT
            u.id_usuario,
            u.tipo_documento::text AS tipo_documento,
            u.numero_documento::text AS numero_documento,
            u.nombre::text AS nombre,
            u.apellidos::text AS apellidos,
            au.email::text AS email,
            (au.raw_app_meta_data ->> 'rol')::text AS rol,
            coalesce((au.raw_app_meta_data ->> 'activo')::boolean, true) AS activo,
            au.created_at
        FROM public.usuario u
        INNER JOIN auth.users au ON u.id_usuario = au.id
        WHERE (au.raw_app_meta_data ->> 'rol') IN ('ADMINISTRATIVO', 'EDUCADOR')
    ),
    pagina AS (
        SELECT *
        FROM personal_filtrado
        ORDER BY created_at DESC, id_usuario ASC
        LIMIT least(greatest(coalesce(p_limite, 10), 1), 100)
        OFFSET greatest(coalesce(p_offset, 0), 0)
    )
    SELECT
        coalesce(
            (SELECT jsonb_agg(to_jsonb(p) ORDER BY p.created_at DESC, p.id_usuario ASC) FROM pagina p),
            '[]'::jsonb
        ) AS items,
        (SELECT count(*)::integer FROM personal_filtrado) AS total_count;
$$;

-- 3. Blindaje PostgREST: revocar EXECUTE heredado desde PUBLIC y roles cliente
REVOKE ALL ON FUNCTION public.obtener_personal(integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.obtener_personal(integer, integer) TO service_role;
