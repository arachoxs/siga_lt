-- ==============================================================================
-- MIGRACIÓN: Separación de lugar_de_origen en pais_origen y ciudad_origen
-- TABLA: public.usuario
-- ==============================================================================

-- 1. Agregar nuevas columnas (sin default arbitrario)
ALTER TABLE public.usuario
    ADD COLUMN IF NOT EXISTS pais_origen VARCHAR(100),
    ADD COLUMN IF NOT EXISTS ciudad_origen VARCHAR(100);

-- 2. Migrar datos existentes (para el superadmin o registros previos)
UPDATE public.usuario
SET 
    pais_origen = 'Colombia',
    ciudad_origen = COALESCE(
        NULLIF(split_part(lugar_de_origen, ',', 1), ''),
        'Pereira'
    )
WHERE lugar_de_origen IS NOT NULL;

-- 3. Establecer NOT NULL en pais_origen una vez migrados los datos
ALTER TABLE public.usuario
    ALTER COLUMN pais_origen SET NOT NULL;

-- 4. Eliminar la columna anterior
ALTER TABLE public.usuario
    DROP COLUMN IF EXISTS lugar_de_origen;

-- 5. Constraint condicional estricta:
--    Si pais_origen = 'Colombia', ciudad_origen NO puede ser NULL ni vacía.
--    Si pais_origen != 'Colombia', ciudad_origen puede ser NULL.
ALTER TABLE public.usuario
    ADD CONSTRAINT chk_usuario_origen CHECK (
        (pais_origen = 'Colombia' AND ciudad_origen IS NOT NULL AND trim(ciudad_origen) <> '')
        OR
        (pais_origen <> 'Colombia')
    );
