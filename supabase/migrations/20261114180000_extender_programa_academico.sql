-- ==============================================================================
-- MIGRACIÓN: Extender programa_academico con requisitos, checks y unicidad
-- Historia de Usuario: HU-06B
-- ==============================================================================

-- 1. Agregar columnas a programa_academico
ALTER TABLE public.programa_academico
  ADD COLUMN IF NOT EXISTS edad_minima SMALLINT,
  ADD COLUMN IF NOT EXISTS edad_maxima SMALLINT,
  ADD COLUMN IF NOT EXISTS requisitos_adicionales TEXT;

-- 2. Constraints de validación
ALTER TABLE public.programa_academico
  ADD CONSTRAINT chk_programa_academico_edades CHECK (
    (edad_minima IS NULL OR (edad_minima >= 1 AND edad_minima <= 120)) AND
    (edad_maxima IS NULL OR (edad_maxima >= 1 AND edad_maxima <= 120)) AND
    (edad_minima IS NULL OR edad_maxima IS NULL OR edad_minima <= edad_maxima)
  ),
  ADD CONSTRAINT chk_programa_academico_nombre_longitud CHECK (
    length(btrim(nombre)) >= 3
  );

-- 3. Función inmutable de normalización de texto para unicidad
-- Preserva la letra 'ñ' propia del español mientras retira acentos y diéresis vocálicas
CREATE OR REPLACE FUNCTION public.normalizar_texto(texto text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
  SELECT btrim(
    regexp_replace(
      translate(
        lower(coalesce(texto, '')),
        'áéíóúüàèìòùäëïöâêîôû',
        'aeiouuaeiouaeioaeiou'
      ),
      '\s+',
      ' ',
      'g'
    )
  );
$$;

-- 4. Índice único funcional sobre el nombre normalizado
CREATE UNIQUE INDEX IF NOT EXISTS uq_programa_academico_nombre
ON public.programa_academico (public.normalizar_texto(nombre));
