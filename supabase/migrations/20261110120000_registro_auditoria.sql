-- ==============================================================================
-- MIGRACIÓN: Tabla inmutable de registro de auditoría y captura de trazabilidad
-- PROYECTO: SIGA-LT
-- ==============================================================================

-- 1. TABLA: public.registro_auditoria
CREATE TABLE IF NOT EXISTS public.registro_auditoria (
    id_auditoria BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tabla_afectada VARCHAR(100) NOT NULL,
    operacion VARCHAR(10) NOT NULL CHECK (operacion IN ('INSERT', 'UPDATE', 'DELETE')),
    id_registro TEXT NOT NULL,
    datos_previos JSONB,
    datos_nuevos JSONB,
    id_autor UUID,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índices de consulta cronológica y por entidad
CREATE INDEX IF NOT EXISTS idx_registro_auditoria_fecha_creacion ON public.registro_auditoria(fecha_creacion DESC);
CREATE INDEX IF NOT EXISTS idx_registro_auditoria_tabla_afectada ON public.registro_auditoria(tabla_afectada);

-- 2. SEGURIDAD RLS
ALTER TABLE public.registro_auditoria ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "registro_auditoria_select_superadmin" ON public.registro_auditoria;
CREATE POLICY "registro_auditoria_select_superadmin"
ON public.registro_auditoria
FOR SELECT
TO authenticated
USING (public.is_superadmin());

-- 3. INMUTABILIDAD: Bloquear cualquier UPDATE o DELETE sobre la bitácora
CREATE OR REPLACE FUNCTION public.bloquear_modificacion_auditoria()
RETURNS trigger
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Los registros de auditoría son inmutables y no pueden ser modificados ni eliminados.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_bloquear_modificacion_auditoria ON public.registro_auditoria;
CREATE TRIGGER trg_bloquear_modificacion_auditoria
BEFORE UPDATE OR DELETE ON public.registro_auditoria
FOR EACH ROW
EXECUTE FUNCTION public.bloquear_modificacion_auditoria();

-- 4. FUNCIÓN DISPARADORA: Soporta PK simple y PK compuesta vía argumentos del trigger
CREATE OR REPLACE FUNCTION public.registrar_auditoria_cambios()
RETURNS trigger
SET search_path = public
SECURITY DEFINER
AS $$
DECLARE
  v_id_registro text;
  v_datos_previos jsonb := null;
  v_datos_nuevos jsonb := null;
  v_registro_ref jsonb;
  v_partes_pk text[] := '{}';
  i int;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_datos_nuevos := to_jsonb(NEW);
    v_registro_ref := v_datos_nuevos;
  ELSIF TG_OP = 'UPDATE' THEN
    v_datos_previos := to_jsonb(OLD);
    v_datos_nuevos := to_jsonb(NEW);
    v_registro_ref := v_datos_nuevos;
  ELSIF TG_OP = 'DELETE' THEN
    v_datos_previos := to_jsonb(OLD);
    v_registro_ref := v_datos_previos;
  END IF;

  -- Si el trigger recibe las columnas de la PK (1 o más), extrae y concatena sus valores
  IF TG_NARGS > 0 THEN
    FOR i IN 0 .. (TG_NARGS - 1) LOOP
      v_partes_pk := array_append(v_partes_pk, coalesce(v_registro_ref ->> TG_ARGV[i], 'null'));
    END LOOP;
    v_id_registro := array_to_string(v_partes_pk, ':');
  ELSE
    v_id_registro := coalesce(
      v_registro_ref ->> ('id_' || TG_TABLE_NAME),
      v_registro_ref ->> 'id',
      'desconocido'
    );
  END IF;

  INSERT INTO public.registro_auditoria (
    tabla_afectada,
    operacion,
    id_registro,
    datos_previos,
    datos_nuevos,
    id_autor,
    fecha_creacion
  ) VALUES (
    TG_TABLE_NAME,
    TG_OP,
    v_id_registro,
    v_datos_previos,
    v_datos_nuevos,
    auth.uid(),
    now()
  );

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- 5. APLICACIÓN AUTOMÁTICA A TODAS LAS TABLAS DE PUBLIC (Una ejecución exacta por tabla)
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT
      t.tablename AS tabla,
      string_agg(quote_literal(a.attname), ', ' ORDER BY a.attnum) AS pk_argumentos
    FROM pg_tables t
    LEFT JOIN pg_index i
      ON i.indrelid = format('public.%I', t.tablename)::regclass
      AND i.indisprimary
    LEFT JOIN pg_attribute a
      ON a.attrelid = i.indrelid
      AND a.attnum = ANY(i.indkey)
    WHERE t.schemaname = 'public'
      AND t.tablename NOT IN ('registro_auditoria', 'schema_migrations')
    GROUP BY t.tablename
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_auditoria_%I ON public.%I;', r.tabla, r.tabla);
    
    IF r.pk_argumentos IS NOT NULL THEN
      EXECUTE format(
        'CREATE TRIGGER trg_auditoria_%I AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.registrar_auditoria_cambios(%s);',
        r.tabla, r.tabla, r.pk_argumentos
      );
    ELSE
      EXECUTE format(
        'CREATE TRIGGER trg_auditoria_%I AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.registrar_auditoria_cambios();',
        r.tabla, r.tabla
      );
    END IF;
  END LOOP;
END;
$$;