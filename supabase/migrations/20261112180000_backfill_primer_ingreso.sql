-- ==============================================================================
-- MIGRACIÓN: Backfill de 'primer_ingreso' en auth.users.raw_app_meta_data
-- HISTORIA: HU-06A (Activación y Onboarding de Colaboradores)
-- PROYECTO: SIGA-LT
-- ==============================================================================

-- 1. BACKFILL: Asegurar que todos los usuarios históricos existentes tengan
--    'primer_ingreso: false' en raw_app_meta_data para que no sean redirigidos
--    forzosamente al onboarding de cambio inicial de contraseña.
UPDATE auth.users
SET raw_app_meta_data = jsonb_set(
    COALESCE(raw_app_meta_data, '{}'::jsonb),
    '{primer_ingreso}',
    'false'::jsonb,
    true
)
WHERE (raw_app_meta_data -> 'primer_ingreso') IS NULL;
