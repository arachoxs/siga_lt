-- ==============================================================================
-- MIGRACIÓN: Creación de vista consolidada de personal institucional
-- PROYECTO: SIGA-LT
-- ==============================================================================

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
    u.activo,
    au.created_at
FROM public.usuario u
INNER JOIN auth.users au ON u.id_usuario = au.id
WHERE (au.raw_app_meta_data ->> 'rol') IN ('ADMINISTRATIVO', 'EDUCADOR');
