-- ==============================================================================
-- MIGRACIÓN: Función RPC segura para completar activación de cuenta de colaborador
-- HISTORIA: HU-06A (Activación y Onboarding de Colaboradores)
-- PROYECTO: SIGA-LT
-- ==============================================================================

-- Función segura con SECURITY DEFINER que permite al colaborador autenticado
-- apagar su propio flag de onboarding 'primer_ingreso' en auth.users.raw_app_meta_data
-- sin necesidad de usar el service_role key en el frontend ni en la Server Action.
CREATE OR REPLACE FUNCTION public.completar_activacion_cuenta()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  -- 1. Validar que la invocación provenga de una sesión autenticada válida
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'No autorizado para completar la activación de cuenta.';
  END IF;

  -- 2. Actualizar estrictamente auth.users del usuario en sesión (auth.uid())
  --    estableciendo 'primer_ingreso' en false.
  UPDATE auth.users
  SET raw_app_meta_data = jsonb_set(
    COALESCE(raw_app_meta_data, '{}'::jsonb),
    '{primer_ingreso}',
    'false'::jsonb,
    true
  )
  WHERE id = v_uid;
END;
$$;

-- Permitir la ejecución a usuarios autenticados
GRANT EXECUTE ON FUNCTION public.completar_activacion_cuenta() TO authenticated;
