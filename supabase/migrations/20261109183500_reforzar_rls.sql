-- ==============================================================================
-- MIGRACIÓN: Refuerzo y blindaje de seguridad RLS e integridad de datos
-- PROYECTO: SIGA-LT
-- DESCRIPCIÓN:
--   1. Triggers BEFORE UPDATE para blindar columnas sensibles en usuario y matricula.
--   2. Optimización de políticas RLS con (SELECT ...) para cacheo por consulta.
--   3. Corrección de brechas en clase, asistencia y nota con validación cruzada.
--   4. Incorporación de políticas DELETE para personal administrativo en asistencia y nota.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. FUNCIÓN Y TRIGGERS: Blindar columnas en UPDATE de usuario y matricula
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.proteger_columnas_actualizacion()
RETURNS trigger AS $$
BEGIN
  IF TG_TABLE_NAME = 'usuario' AND NOT public.is_superadmin() THEN
    IF NEW.id_usuario IS DISTINCT FROM OLD.id_usuario
       OR NEW.activo IS DISTINCT FROM OLD.activo
       OR NEW.numero_documento IS DISTINCT FROM OLD.numero_documento
       OR NEW.tipo_documento IS DISTINCT FROM OLD.tipo_documento THEN
      RAISE EXCEPTION 'No tiene permisos para modificar campos administrativos o de identidad.';
    END IF;
  END IF;

  IF TG_TABLE_NAME = 'matricula' AND NOT public.is_staff() THEN
    IF NEW.id_matricula IS DISTINCT FROM OLD.id_matricula
       OR NEW.id_estudiante IS DISTINCT FROM OLD.id_estudiante
       OR NEW.id_grupo IS DISTINCT FROM OLD.id_grupo
       OR NEW.fecha_inscripcion IS DISTINCT FROM OLD.fecha_inscripcion
       OR (OLD.fecha_desercion IS NOT NULL AND NEW.fecha_desercion IS DISTINCT FROM OLD.fecha_desercion) THEN
      RAISE EXCEPTION 'Solo se permite registrar la deserción sobre una matrícula activa.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_proteger_usuario_update ON public.usuario;
CREATE TRIGGER trg_proteger_usuario_update
BEFORE UPDATE ON public.usuario
FOR EACH ROW EXECUTE FUNCTION public.proteger_columnas_actualizacion();

DROP TRIGGER IF EXISTS trg_proteger_matricula_update ON public.matricula;
CREATE TRIGGER trg_proteger_matricula_update
BEFORE UPDATE ON public.matricula
FOR EACH ROW EXECUTE FUNCTION public.proteger_columnas_actualizacion();

-- ------------------------------------------------------------------------------
-- 2. POLÍTICA: public.usuario (UPDATE)
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "usuario_update_policy" ON public.usuario;
CREATE POLICY "usuario_update_policy"
ON public.usuario
FOR UPDATE
TO authenticated
USING (
  (SELECT public.is_superadmin())
  OR (id_usuario = (SELECT auth.uid()) AND activo = true)
)
WITH CHECK (
  (SELECT public.is_superadmin())
  OR (id_usuario = (SELECT auth.uid()) AND activo = true)
);

-- ------------------------------------------------------------------------------
-- 3. POLÍTICAS: public.clase (UPDATE y DELETE)
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "clase_update_delete_policy" ON public.clase;
DROP POLICY IF EXISTS "clase_update_policy" ON public.clase;
CREATE POLICY "clase_update_policy"
ON public.clase
FOR UPDATE
TO authenticated
USING (
  (SELECT public.is_staff())
  OR (
    id_educador = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.educador_grupo eg
      WHERE eg.id_grupo = public.clase.id_grupo
        AND eg.id_educador = (SELECT auth.uid())
    )
  )
)
WITH CHECK (
  (SELECT public.is_staff())
  OR (
    id_educador = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.educador_grupo eg
      WHERE eg.id_grupo = public.clase.id_grupo
        AND eg.id_educador = (SELECT auth.uid())
    )
  )
);

DROP POLICY IF EXISTS "clase_delete_policy" ON public.clase;
CREATE POLICY "clase_delete_policy"
ON public.clase
FOR DELETE
TO authenticated
USING (
  (SELECT public.is_staff())
  OR (
    id_educador = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.educador_grupo eg
      WHERE eg.id_grupo = public.clase.id_grupo
        AND eg.id_educador = (SELECT auth.uid())
    )
  )
);

-- ------------------------------------------------------------------------------
-- 4. POLÍTICAS: public.asistencia (INSERT, UPDATE y DELETE)
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "asistencia_insert_policy" ON public.asistencia;
CREATE POLICY "asistencia_insert_policy"
ON public.asistencia
FOR INSERT
TO authenticated
WITH CHECK (
  (SELECT public.is_staff())
  OR EXISTS (
    SELECT 1
    FROM public.clase c
    JOIN public.matricula m ON m.id_grupo = c.id_grupo
    JOIN public.educador_grupo eg ON eg.id_grupo = c.id_grupo
    WHERE c.id_clase = public.asistencia.id_clase
      AND m.id_matricula = public.asistencia.id_matricula
      AND eg.id_educador = (SELECT auth.uid())
  )
);

DROP POLICY IF EXISTS "asistencia_update_policy" ON public.asistencia;
CREATE POLICY "asistencia_update_policy"
ON public.asistencia
FOR UPDATE
TO authenticated
USING (
  (SELECT public.is_staff())
  OR EXISTS (
    SELECT 1
    FROM public.clase c
    JOIN public.matricula m ON m.id_grupo = c.id_grupo
    JOIN public.educador_grupo eg ON eg.id_grupo = c.id_grupo
    WHERE c.id_clase = public.asistencia.id_clase
      AND m.id_matricula = public.asistencia.id_matricula
      AND eg.id_educador = (SELECT auth.uid())
  )
)
WITH CHECK (
  (SELECT public.is_staff())
  OR EXISTS (
    SELECT 1
    FROM public.clase c
    JOIN public.matricula m ON m.id_grupo = c.id_grupo
    JOIN public.educador_grupo eg ON eg.id_grupo = c.id_grupo
    WHERE c.id_clase = public.asistencia.id_clase
      AND m.id_matricula = public.asistencia.id_matricula
      AND eg.id_educador = (SELECT auth.uid())
  )
);

DROP POLICY IF EXISTS "asistencia_delete_policy" ON public.asistencia;
CREATE POLICY "asistencia_delete_policy"
ON public.asistencia
FOR DELETE
TO authenticated
USING ((SELECT public.is_staff()));

-- ------------------------------------------------------------------------------
-- 5. POLÍTICAS: public.nota (INSERT, UPDATE y DELETE)
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "nota_insert_policy" ON public.nota;
CREATE POLICY "nota_insert_policy"
ON public.nota
FOR INSERT
TO authenticated
WITH CHECK (
  (SELECT public.is_staff())
  OR (
    id_educador = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.matricula m
      JOIN public.grupo g ON g.id_grupo = m.id_grupo
      JOIN public.indicador i ON i.id_programa = g.id_programa
      JOIN public.educador_grupo eg ON eg.id_grupo = g.id_grupo
      WHERE m.id_matricula = public.nota.id_matricula
        AND i.id_indicador = public.nota.id_indicador
        AND eg.id_educador = (SELECT auth.uid())
    )
  )
);

DROP POLICY IF EXISTS "nota_update_policy" ON public.nota;
CREATE POLICY "nota_update_policy"
ON public.nota
FOR UPDATE
TO authenticated
USING (
  (SELECT public.is_staff())
  OR (
    id_educador = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.matricula m
      JOIN public.grupo g ON g.id_grupo = m.id_grupo
      JOIN public.indicador i ON i.id_programa = g.id_programa
      JOIN public.educador_grupo eg ON eg.id_grupo = g.id_grupo
      WHERE m.id_matricula = public.nota.id_matricula
        AND i.id_indicador = public.nota.id_indicador
        AND eg.id_educador = (SELECT auth.uid())
    )
  )
)
WITH CHECK (
  (SELECT public.is_staff())
  OR (
    id_educador = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.matricula m
      JOIN public.grupo g ON g.id_grupo = m.id_grupo
      JOIN public.indicador i ON i.id_programa = g.id_programa
      JOIN public.educador_grupo eg ON eg.id_grupo = g.id_grupo
      WHERE m.id_matricula = public.nota.id_matricula
        AND i.id_indicador = public.nota.id_indicador
        AND eg.id_educador = (SELECT auth.uid())
    )
  )
);

DROP POLICY IF EXISTS "nota_delete_policy" ON public.nota;
CREATE POLICY "nota_delete_policy"
ON public.nota
FOR DELETE
TO authenticated
USING ((SELECT public.is_staff()));
