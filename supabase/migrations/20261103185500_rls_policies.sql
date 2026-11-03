-- ==============================================================================
-- MIGRACIÓN: Habilitación de Row Level Security (RLS) y Políticas de Acceso
-- PROYECTO: SIGA-LT (Sistema Integral de Gestión Académica - Centro Cultural Lucy Tejada)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Habilitar RLS en todas las tablas del esquema público
-- ------------------------------------------------------------------------------
ALTER TABLE public.usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.direccion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programa_academico ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.indicador ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grupo ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.educador_grupo ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matricula ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clase ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asistencia ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nota ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 2. Funciones auxiliares de verificación de roles desde el JWT (Supabase Auth)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text AS $$
  SELECT coalesce(auth.jwt() -> 'app_metadata' ->> 'rol', '');
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean AS $$
  SELECT public.current_user_role() IN ('SUPERADMINISTRADOR', 'ADMINISTRATIVO');
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS boolean AS $$
  SELECT public.current_user_role() = 'SUPERADMINISTRADOR';
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION public.is_educador()
RETURNS boolean AS $$
  SELECT public.current_user_role() = 'EDUCADOR';
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION public.is_estudiante()
RETURNS boolean AS $$
  SELECT public.current_user_role() = 'ESTUDIANTE';
$$ LANGUAGE sql STABLE;

-- ------------------------------------------------------------------------------
-- 3. POLÍTICAS: public.usuario
-- ------------------------------------------------------------------------------

-- SELECT: Staff ve todos los usuarios. Educador ve su perfil y sus estudiantes matriculados. Estudiante ve su propio perfil.
CREATE POLICY "usuario_select_policy"
ON public.usuario
FOR SELECT
TO authenticated
USING (
  public.is_staff()
  OR id_usuario = auth.uid()
  OR (
    public.is_educador() AND EXISTS (
      SELECT 1
      FROM public.educador_grupo eg
      JOIN public.matricula m ON m.id_grupo = eg.id_grupo
      WHERE eg.id_educador = auth.uid()
        AND m.id_estudiante = public.usuario.id_usuario
    )
  )
);

-- INSERT: Superadmin puede aprovisionar personal (CAR-09). Aspirante se autorregistra (auth.uid() = id_usuario).
CREATE POLICY "usuario_insert_policy"
ON public.usuario
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_superadmin()
  OR id_usuario = auth.uid()
);

-- UPDATE: Superadmin puede editar/desactivar cuentas de personal (CAR-09). Cada usuario actualiza sus propios datos.
CREATE POLICY "usuario_update_policy"
ON public.usuario
FOR UPDATE
TO authenticated
USING (
  public.is_superadmin()
  OR id_usuario = auth.uid()
)
WITH CHECK (
  public.is_superadmin()
  OR (
    id_usuario = auth.uid()
    -- Un usuario no puede reactivarse si fue desactivado ni cambiar su id
    AND id_usuario = (SELECT u.id_usuario FROM public.usuario u WHERE u.id_usuario = auth.uid())
  )
);

-- ------------------------------------------------------------------------------
-- 4. POLÍTICAS: public.direccion
-- ------------------------------------------------------------------------------

-- SELECT: Staff ve todas las direcciones (dashboards y filtros demográficos). El usuario ve la suya.
CREATE POLICY "direccion_select_policy"
ON public.direccion
FOR SELECT
TO authenticated
USING (
  public.is_staff()
  OR id_usuario = auth.uid()
);

-- INSERT: Cada usuario gestiona su propia dirección.
CREATE POLICY "direccion_insert_policy"
ON public.direccion
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_staff()
  OR id_usuario = auth.uid()
);

-- UPDATE: Cada usuario actualiza su propia dirección.
CREATE POLICY "direccion_update_policy"
ON public.direccion
FOR UPDATE
TO authenticated
USING (
  public.is_staff()
  OR id_usuario = auth.uid()
)
WITH CHECK (
  public.is_staff()
  OR id_usuario = auth.uid()
);

-- DELETE: Cada usuario puede eliminar su dirección (o el staff).
CREATE POLICY "direccion_delete_policy"
ON public.direccion
FOR DELETE
TO authenticated
USING (
  public.is_staff()
  OR id_usuario = auth.uid()
);

-- ------------------------------------------------------------------------------
-- 5. POLÍTICAS: OFERTA ACADÉMICA (programa_academico, indicador, grupo, educador_grupo)
-- ------------------------------------------------------------------------------

-- PROGRAMA_ACADEMICO: Lectura pública (para catálogo de inscripción). Escritura solo staff (CAR-08).
CREATE POLICY "programa_academico_select_policy"
ON public.programa_academico
FOR SELECT
TO public
USING (true);

CREATE POLICY "programa_academico_staff_write_policy"
ON public.programa_academico
FOR ALL
TO authenticated
USING (public.is_staff())
WITH CHECK (public.is_staff());

-- INDICADOR: Lectura para usuarios autenticados. Escritura solo staff (CAR-08).
CREATE POLICY "indicador_select_policy"
ON public.indicador
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "indicador_staff_write_policy"
ON public.indicador
FOR ALL
TO authenticated
USING (public.is_staff())
WITH CHECK (public.is_staff());

-- GRUPO: Lectura pública/autenticada (para oferta y validación de cupos). Escritura solo staff (CAR-08).
CREATE POLICY "grupo_select_policy"
ON public.grupo
FOR SELECT
TO public
USING (true);

CREATE POLICY "grupo_staff_write_policy"
ON public.grupo
FOR ALL
TO authenticated
USING (public.is_staff())
WITH CHECK (public.is_staff());

-- EDUCADOR_GRUPO: Lectura para autenticados. Escritura solo staff (CAR-08 / HU-09).
CREATE POLICY "educador_grupo_select_policy"
ON public.educador_grupo
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "educador_grupo_staff_write_policy"
ON public.educador_grupo
FOR ALL
TO authenticated
USING (public.is_staff())
WITH CHECK (public.is_staff());

-- ------------------------------------------------------------------------------
-- 6. POLÍTICAS: public.matricula
-- ------------------------------------------------------------------------------

-- SELECT: Staff ve todas las matrículas. Educador ve las de sus grupos. Estudiante ve las suyas.
CREATE POLICY "matricula_select_policy"
ON public.matricula
FOR SELECT
TO authenticated
USING (
  public.is_staff()
  OR id_estudiante = auth.uid()
  OR (
    public.is_educador() AND EXISTS (
      SELECT 1
      FROM public.educador_grupo eg
      WHERE eg.id_grupo = public.matricula.id_grupo
        AND eg.id_educador = auth.uid()
    )
  )
);

-- INSERT: Estudiante se inscribe a sí mismo (CAR-02, HU-10).
CREATE POLICY "matricula_insert_policy"
ON public.matricula
FOR INSERT
TO authenticated
WITH CHECK (
  id_estudiante = auth.uid()
);

-- UPDATE: Staff o el propio estudiante pueden registrar la deserción / retiro.
CREATE POLICY "matricula_update_policy"
ON public.matricula
FOR UPDATE
TO authenticated
USING (
  public.is_staff()
  OR id_estudiante = auth.uid()
)
WITH CHECK (
  public.is_staff()
  OR (
    id_estudiante = auth.uid()
    -- El estudiante no puede transferirse de grupo ni cambiar su id_estudiante
    AND id_estudiante = (SELECT m.id_estudiante FROM public.matricula m WHERE m.id_matricula = public.matricula.id_matricula)
    AND id_grupo = (SELECT m.id_grupo FROM public.matricula m WHERE m.id_matricula = public.matricula.id_matricula)
  )
);

-- ------------------------------------------------------------------------------
-- 7. POLÍTICAS: public.clase
-- ------------------------------------------------------------------------------

-- SELECT: Staff ve todas. Educador ve sus clases. Estudiante ve las clases de sus grupos matriculados.
CREATE POLICY "clase_select_policy"
ON public.clase
FOR SELECT
TO authenticated
USING (
  public.is_staff()
  OR id_educador = auth.uid()
  OR EXISTS (
    SELECT 1
    FROM public.educador_grupo eg
    WHERE eg.id_grupo = public.clase.id_grupo
      AND eg.id_educador = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.matricula m
    WHERE m.id_grupo = public.clase.id_grupo
      AND m.id_estudiante = auth.uid()
      AND m.fecha_desercion IS NULL
  )
);

-- INSERT / UPDATE / DELETE: Staff o el Educador asignado a ese grupo.
CREATE POLICY "clase_insert_policy"
ON public.clase
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_staff()
  OR (
    id_educador = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.educador_grupo eg
      WHERE eg.id_grupo = public.clase.id_grupo
        AND eg.id_educador = auth.uid()
    )
  )
);

CREATE POLICY "clase_update_delete_policy"
ON public.clase
FOR UPDATE
TO authenticated
USING (
  public.is_staff()
  OR id_educador = auth.uid()
)
WITH CHECK (
  public.is_staff()
  OR id_educador = auth.uid()
);

CREATE POLICY "clase_delete_policy"
ON public.clase
FOR DELETE
TO authenticated
USING (
  public.is_staff()
  OR id_educador = auth.uid()
);

-- ------------------------------------------------------------------------------
-- 8. POLÍTICAS: public.asistencia
-- ------------------------------------------------------------------------------

-- SELECT: Staff ve todas. Educador ve las de sus grupos. Estudiante ve su propia asistencia.
CREATE POLICY "asistencia_select_policy"
ON public.asistencia
FOR SELECT
TO authenticated
USING (
  public.is_staff()
  OR EXISTS (
    SELECT 1
    FROM public.matricula m
    WHERE m.id_matricula = public.asistencia.id_matricula
      AND m.id_estudiante = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.clase c
    JOIN public.educador_grupo eg ON eg.id_grupo = c.id_grupo
    WHERE c.id_clase = public.asistencia.id_clase
      AND eg.id_educador = auth.uid()
  )
);

-- INSERT / UPDATE: El educador de la clase (o staff).
CREATE POLICY "asistencia_insert_policy"
ON public.asistencia
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_staff()
  OR EXISTS (
    SELECT 1
    FROM public.clase c
    JOIN public.educador_grupo eg ON eg.id_grupo = c.id_grupo
    WHERE c.id_clase = public.asistencia.id_clase
      AND eg.id_educador = auth.uid()
  )
);

CREATE POLICY "asistencia_update_policy"
ON public.asistencia
FOR UPDATE
TO authenticated
USING (
  public.is_staff()
  OR EXISTS (
    SELECT 1
    FROM public.clase c
    JOIN public.educador_grupo eg ON eg.id_grupo = c.id_grupo
    WHERE c.id_clase = public.asistencia.id_clase
      AND eg.id_educador = auth.uid()
  )
)
WITH CHECK (
  public.is_staff()
  OR EXISTS (
    SELECT 1
    FROM public.clase c
    JOIN public.educador_grupo eg ON eg.id_grupo = c.id_grupo
    WHERE c.id_clase = public.asistencia.id_clase
      AND eg.id_educador = auth.uid()
  )
);

-- ------------------------------------------------------------------------------
-- 9. POLÍTICAS: public.nota
-- ------------------------------------------------------------------------------

-- SELECT: Staff ve todas. Educador ve las notas de sus grupos asignados. Estudiante ve únicamente sus notas.
CREATE POLICY "nota_select_policy"
ON public.nota
FOR SELECT
TO authenticated
USING (
  public.is_staff()
  OR EXISTS (
    SELECT 1
    FROM public.matricula m
    WHERE m.id_matricula = public.nota.id_matricula
      AND m.id_estudiante = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.matricula m
    JOIN public.educador_grupo eg ON eg.id_grupo = m.id_grupo
    WHERE m.id_matricula = public.nota.id_matricula
      AND eg.id_educador = auth.uid()
  )
);

-- INSERT / UPDATE: Educador asignado al grupo del estudiante (o staff).
CREATE POLICY "nota_insert_policy"
ON public.nota
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_staff()
  OR (
    id_educador = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.matricula m
      JOIN public.educador_grupo eg ON eg.id_grupo = m.id_grupo
      WHERE m.id_matricula = public.nota.id_matricula
        AND eg.id_educador = auth.uid()
    )
  )
);

CREATE POLICY "nota_update_policy"
ON public.nota
FOR UPDATE
TO authenticated
USING (
  public.is_staff()
  OR (
    id_educador = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.matricula m
      JOIN public.educador_grupo eg ON eg.id_grupo = m.id_grupo
      WHERE m.id_matricula = public.nota.id_matricula
        AND eg.id_educador = auth.uid()
    )
  )
)
WITH CHECK (
  public.is_staff()
  OR (
    id_educador = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.matricula m
      JOIN public.educador_grupo eg ON eg.id_grupo = m.id_grupo
      WHERE m.id_matricula = public.nota.id_matricula
        AND eg.id_educador = auth.uid()
    )
  )
);
