-- Tipos ENUM personalizados
DO $$ BEGIN
    CREATE TYPE tipo_genero AS ENUM ('MASCULINO', 'FEMENINO', 'OTRO');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE tipo_documento_identidad AS ENUM (
        'CC',          -- Cédula de Ciudadanía
        'TI',          -- Tarjeta de Identidad
        'CE',          -- Cédula de Extranjería
        'PASAPORTE',   -- Pasaporte
        'PEP',         -- Permiso Especial de Permanencia
        'PPT',         -- Permiso por Protección Temporal
        'RC',          -- Registro Civil
        'OTRO'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE rol_usuario AS ENUM (
        'SUPERADMINISTRADOR',
        'ADMINISTRATIVO',
        'EDUCADOR',
        'ESTUDIANTE'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 1. USUARIO (Referencia 1:1 a auth.users)
CREATE TABLE IF NOT EXISTS public.usuario (
    id_usuario UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nombre_de_usuario VARCHAR(50) NOT NULL UNIQUE,
    tipo_documento tipo_documento_identidad NOT NULL,
    numero_documento VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    genero tipo_genero NOT NULL,
    lugar_de_origen VARCHAR(150) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT true,
    fecha_aceptacion_datos TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
ALTER TABLE public.usuario ENABLE ROW LEVEL SECURITY;

-- 2. DIRECCION (Extension 1:0..1 del usuario)
CREATE TABLE IF NOT EXISTS public.direccion (
    id_direccion BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_usuario UUID NOT NULL UNIQUE REFERENCES public.usuario(id_usuario) ON DELETE CASCADE,
    departamento VARCHAR(100) NOT NULL,
    municipio VARCHAR(100) NOT NULL,
    barrio VARCHAR(100) NOT NULL,
    direccion VARCHAR(255) NOT NULL,
    detalle VARCHAR(255)
);
ALTER TABLE public.direccion ENABLE ROW LEVEL SECURITY;

-- 3. PROGRAMA_ACADEMICO
CREATE TABLE IF NOT EXISTS public.programa_academico (
    id_programa BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL
);
ALTER TABLE public.programa_academico ENABLE ROW LEVEL SECURITY;

-- 4. INDICADOR
CREATE TABLE IF NOT EXISTS public.indicador (
    id_indicador BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_programa BIGINT NOT NULL REFERENCES public.programa_academico(id_programa) ON DELETE RESTRICT,
    codigo VARCHAR(20) NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT uq_indicador_programa_codigo UNIQUE (id_programa, codigo)
);
ALTER TABLE public.indicador ENABLE ROW LEVEL SECURITY;

-- 5. GRUPO
CREATE TABLE IF NOT EXISTS public.grupo (
    id_grupo BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_programa BIGINT NOT NULL REFERENCES public.programa_academico(id_programa) ON DELETE RESTRICT,
    codigo_grupo VARCHAR(50) NOT NULL,
    cupo_maximo INT NOT NULL CHECK (cupo_maximo > 0),
    horario JSONB NOT NULL DEFAULT '[]'::jsonb,
    fecha_inicio DATE NOT NULL,
    fecha_finalizacion DATE NOT NULL,
    fecha_limite_inscripcion DATE NOT NULL,
    CONSTRAINT chk_fechas_grupo CHECK (
        fecha_limite_inscripcion <= fecha_inicio AND
        fecha_inicio <= fecha_finalizacion
    )
);
ALTER TABLE public.grupo ENABLE ROW LEVEL SECURITY;

-- 6. EDUCADOR_GRUPO
CREATE TABLE IF NOT EXISTS public.educador_grupo (
    id_educador UUID NOT NULL REFERENCES public.usuario(id_usuario) ON DELETE RESTRICT,
    id_grupo BIGINT NOT NULL REFERENCES public.grupo(id_grupo) ON DELETE CASCADE,
    PRIMARY KEY (id_educador, id_grupo)
);
ALTER TABLE public.educador_grupo ENABLE ROW LEVEL SECURITY;

-- 7. MATRICULA
CREATE TABLE IF NOT EXISTS public.matricula (
    id_matricula BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_estudiante UUID NOT NULL REFERENCES public.usuario(id_usuario) ON DELETE RESTRICT,
    id_grupo BIGINT NOT NULL REFERENCES public.grupo(id_grupo) ON DELETE RESTRICT,
    fecha_inscripcion DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_desercion DATE,
    CONSTRAINT uq_matricula_estudiante_grupo UNIQUE (id_estudiante, id_grupo),
    CONSTRAINT chk_fechas_matricula CHECK (
        fecha_desercion IS NULL OR fecha_desercion >= fecha_inscripcion
    )
);
ALTER TABLE public.matricula ENABLE ROW LEVEL SECURITY;

-- 8. CLASE
CREATE TABLE IF NOT EXISTS public.clase (
    id_clase BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_grupo BIGINT NOT NULL REFERENCES public.grupo(id_grupo) ON DELETE CASCADE,
    id_educador UUID NOT NULL REFERENCES public.usuario(id_usuario) ON DELETE RESTRICT,
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_finalizacion TIME NOT NULL,
    CONSTRAINT chk_horas_clase CHECK (hora_finalizacion > hora_inicio)
);
ALTER TABLE public.clase ENABLE ROW LEVEL SECURITY;

-- 9. ASISTENCIA
CREATE TABLE IF NOT EXISTS public.asistencia (
    id_matricula BIGINT NOT NULL REFERENCES public.matricula(id_matricula) ON DELETE CASCADE,
    id_clase BIGINT NOT NULL REFERENCES public.clase(id_clase) ON DELETE CASCADE,
    asistio BOOLEAN NOT NULL DEFAULT false,
    motivo_inasistencia VARCHAR(255),
    PRIMARY KEY (id_matricula, id_clase)
);
ALTER TABLE public.asistencia ENABLE ROW LEVEL SECURITY;

-- 10. NOTA
CREATE TABLE IF NOT EXISTS public.nota (
    id_nota BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_matricula BIGINT NOT NULL REFERENCES public.matricula(id_matricula) ON DELETE CASCADE,
    id_indicador BIGINT NOT NULL REFERENCES public.indicador(id_indicador) ON DELETE RESTRICT,
    id_educador UUID NOT NULL REFERENCES public.usuario(id_usuario) ON DELETE RESTRICT,
    calificacion_cualitativa SMALLINT NOT NULL CHECK (calificacion_cualitativa BETWEEN 1 AND 4),
    observaciones TEXT,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    CONSTRAINT uq_nota_matricula_indicador UNIQUE (id_matricula, id_indicador)
);
ALTER TABLE public.nota ENABLE ROW LEVEL SECURITY;
