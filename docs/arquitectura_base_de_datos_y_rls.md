# ARQUITECTURA DE DATOS Y DECISIONES DE MODELADO (SIGA-LT)

> **Propósito del documento:**  
> Este documento sirve como referencia técnica y fuente de verdad para desarrolladores y agentes de inteligencia artificial. Detalla el diseño del esquema de base de datos relacional, la estrategia de autenticación y roles, las restricciones de integridad y las políticas de seguridad a nivel de fila (Row Level Security - RLS) implementadas en Supabase (PostgreSQL) para el proyecto **SIGA-LT** (Centro Cultural Lucy Tejada).

---

## 1. Visión General del Modelo

El modelo cubre tres pilares principales:
1. **Identidad y Perfiles:** Integración 1:1 con `auth.users` de Supabase y extensión opcional de domicilio 1:0..1.
2. **Oferta Académica:** Catálogo de programas, grupos, horarios, cupos, indicadores cualitativos y asignación docente.
3. **Seguimiento Académico y Operativo:** Matrícula en línea, deserción, clases/sesiones, asistencia por sesión y calificaciones cualitativas basadas en indicadores de desempeño.

---

## 2. Decisiones Clave de Diseño y Tipos de Datos

### 2.1. Gestión de Identidad y Roles (Auth vs Perfil)
- **Tabla nativa `auth.users`:** Administrada internamente por Supabase. Almacena credenciales, email y metadatos.
- **Roles en `app_metadata`:** Los roles del sistema se guardan en `auth.users.raw_app_meta_data ->> 'rol'` para que viajen firmados criptográficamente en el JWT (`auth.jwt()`).
  - Roles soportados:
    - `SUPERADMINISTRADOR`
    - `ADMINISTRATIVO`
    - `EDUCADOR`
    - `ESTUDIANTE`
- **Tabla `public.usuario`:** Extensión de perfil vinculada 1:1 con `auth.users(id)`:
  - `id_usuario UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`.
  - No genera UUID aleatorio propio; adopta directamente el `id` asignado por Supabase Auth.
- **Tipos ENUM:**
  - `rol_usuario`: Enum de referencia para consistencia de roles (`'SUPERADMINISTRADOR'`, `'ADMINISTRATIVO'`, `'EDUCADOR'`, `'ESTUDIANTE'`).
  - `tipo_documento_identidad`: Enum para estandarizar documentos en Colombia (`'CC'`, `'TI'`, `'CE'`, `'PASAPORTE'`, `'PEP'`, `'PPT'`, `'RC'`, `'OTRO'`).
  - `tipo_genero`: Enum para segmentación demográfica (`'MASCULINO'`, `'FEMENINO'`, `'OTRO'`).

### 2.2. Extensiones de PostgreSQL
- No se requiere `uuid-ossp` ni `pgcrypto` para el esquema relacional, ya que PostgreSQL nativo (v13+) incluye `gen_random_uuid()` y las tablas públicas utilizan llaves foráneas heredadas o llaves compuestas/identitarias (`BIGINT GENERATED ALWAYS AS IDENTITY`).

### 2.3. Evaluación Cualitativa (`nota`)
- El CCLT no utiliza notas numéricas decimales tradicionales.
- `calificacion_cualitativa` se modela como `SMALLINT` con restricción de rango:
  - `CHECK (calificacion_cualitativa BETWEEN 1 AND 4)`
  - Escala: `1: BAJO`, `2: BASICO`, `3: ALTO`, `4: SUPERIOR`.

---

## 3. Integridad Referencial y Restricciones de Negocio

| Tabla | Restricción / Integridad | Propósito de Negocio |
| :--- | :--- | :--- |
| `direccion` | `id_usuario UUID UNIQUE` | Asegura una relación **1:0..1** (a lo sumo un domicilio por usuario). |
| `indicador` | `UNIQUE(id_programa, codigo)` | Impide códigos de indicador repetidos dentro del mismo programa académico. |
| `grupo` | `CHECK (cupo_maximo > 0)` | Garantiza que la capacidad asignada sea estrictamente positiva. |
| `grupo` | `CHECK (fecha_limite_inscripcion <= fecha_inicio AND fecha_inicio <= fecha_finalizacion)` | Asegura coherencia cronológica en el ciclo de vida del grupo. |
| `educador_grupo` | `PRIMARY KEY (id_educador, id_grupo)` | Tabla intermedia N:M; impide vincular al mismo educador dos veces al mismo grupo. |
| `matricula` | `UNIQUE(id_estudiante, id_grupo)` | Evita matrículas duplicadas de un estudiante en un mismo grupo. |
| `matricula` | `CHECK (fecha_desercion IS NULL OR fecha_desercion >= fecha_inscripcion)` | Previene registrar deserciones previas a la fecha de matrícula. |
| `clase` | `CHECK (hora_finalizacion > hora_inicio)` | Valida que el intervalo horario de la sesión sea coherente. |
| `asistencia` | `PRIMARY KEY (id_matricula, id_clase)` | Garantiza unicidad del registro de asistencia por sesión y estudiante. |
| `nota` | `UNIQUE(id_matricula, id_indicador)` | Asegura una única calificación por indicador evaluado para cada matrícula. |

---

## 4. Matriz de Autorización y Principios RLS (Row Level Security)

La seguridad se ejecuta en el motor de base de datos a través de RLS en todas las tablas del esquema `public`. Las políticas leen el rol directamente del JWT para máxima velocidad (`auth.jwt() -> 'app_metadata' ->> 'rol'`).

### 4.1. Concepto de Jerarquía: Staff vs Superadministrador
- **`is_staff()`:** Agrupa a `SUPERADMINISTRADOR` y `ADMINISTRATIVO`. Ambos comparten el 100% de la gestión académica (creación de programas, grupos, indicadores, asignación docente, consulta de reportes y dashboards).
- **`is_superadmin()`:** Es simplemente un administrativo con un permiso exclusivo adicional:
  1. Aprovisionar, actualizar y desactivar cuentas de personal (`ADMINISTRATIVO` y `EDUCADOR`) según `CAR-09`.
  2. Consultar auditorías de sistema (`RNF-3`, `HU-04`, `HU-05`).

### 4.2. Matriz Resumen de Políticas RLS

```
Operaciones permitidas por rol y tabla:
[C] = Create (INSERT)  |  [R] = Read (SELECT)  |  [U] = Update  |  [D] = Delete
```

| Tabla | Superadmin | Administrativo | Educador | Estudiante / Aspirante |
| :--- | :---: | :---: | :---: | :---: |
| **`usuario`** | C, R, U (Staff) | R (Todos) | R (Propio y alumnos a cargo) | C (Registro propio), R (Propio), U (Datos propios) |
| **`direccion`** | C, R, U, D | C, R, U, D | C, R, U, D (Solo propia) | C, R, U, D (Solo propia) |
| **`programa_academico`** | C, R, U, D | C, R, U, D | R (Público/Autenticado) | R (Público/Autenticado para inscripción) |
| **`indicador`** | C, R, U, D | C, R, U, D | R (Para evaluar) | R (Para consultar criterios) |
| **`grupo`** | C, R, U, D | C, R, U, D | R (Público/Autenticado) | R (Público/Autenticado para cupos) |
| **`educador_grupo`** | C, R, U, D | C, R, U, D | R (Ver sus asignaciones) | R (Ver docente asignado) |
| **`matricula`** | R, U (Deserción) | R, U (Deserción) | R (Solo alumnos de sus grupos) | **C** (Inscripción propia), R (Propia), **U (Auto-deserción)** |
| **`clase`** | C, R, U, D | C, R, U, D | C, R, U, D (Solo en sus grupos asignados) | R (Solo sesiones de sus grupos activos) |
| **`asistencia`** | C, R, U, D | C, R, U, D | **C, R, U** (Solo en sus clases/grupos) | R (Solo su propia asistencia) |
| **`nota`** | C, R, U, D | C, R, U, D | **C, R, U** (Solo en sus grupos/indicadores) | R (Solo sus propias notas) |

---

## 5. Casos de Negocio Especiales para Agentes IA

Al implementar nuevas Server Actions, Route Handlers o consultas frontend en Next.js, tener siempre en cuenta:

1. **Auto-matrícula y Auto-deserción (`HU-10`, `matricula`):**
   - El estudiante ejecuta su matrícula directamente (`INSERT INTO public.matricula WITH id_estudiante = auth.uid()`).
   - El estudiante puede retirarse por sí mismo actualizando `fecha_desercion = CURRENT_DATE` en su matrícula. La política RLS impide que altere el `id_grupo` o el `id_estudiante` durante dicha actualización.
2. **Auditoría e Inmutabilidad de Borrado:**
   - En `usuario`, la desactivación de cuentas se hace lógicamente mediante `activo = false` (`CAR-09`), nunca eliminando filas físicamente para proteger el histórico de notas y asistencias.
   - En `matricula`, la cancelación o abandono se gestiona registrando `fecha_desercion`, alimentando así el *Dashboard de Deserción* (`CAR-12` / `HU-29`).
3. **Restricción de Acceso Docente:**
   - Un educador **únicamente** puede crear sesiones (`clase`), tomar asistencia (`asistencia`) y calificar (`nota`) en aquellos grupos donde exista un registro previo en `public.educador_grupo` vinculando su `id_educador`.
