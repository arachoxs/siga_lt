# BACKLOG DE PRODUCTO: PROYECTO SIGA-LT

> **Documento:** Historias de Usuario del Sistema Integral de Gestión Académica del Centro Cultural Lucy Tejada (**SIGA-LT**).  
> **Equipo de Desarrollo:** arachoxs y vor7ex  
> **Fecha de Actualización:** 3 de noviembre de 2026  
> **Tablero de Seguimiento (GitHub Projects v2):** [#5 siga_lt](https://github.com/users/arachoxs/projects/5)

---

## 1. Contexto y Arquitectura

- **Propósito:** Plataforma web integral para modernizar, centralizar y automatizar la gestión académica y administrativa del Centro Cultural Lucy Tejada (CCLT), dirigida a estudiantes, educadores, personal administrativo y superadministradores.
- **Stack Tecnológico:**
  - **Frontend y Backend:** Next.js (App Router, Server Actions / Route Handlers)
  - **Base de Datos y Autenticación:** Supabase (PostgreSQL, Supabase Auth con RBAC y MFA)
  - **Comunicaciones (SMTP):** Resend
- **Decisiones Críticas:**
  - Control de Acceso Basado en Roles (**RBAC**): Estudiante, Educador, Personal Administrativo y Superadministrador con MFA obligatorio.
  - Flujo de matrícula unificado: El registro del aspirante y la inscripción al programa/grupo se ejecutan en un único flujo de formulario en línea.

---

## 2. Historias de Usuario

### Bloque 1: Gestión de Cuentas, Seguridad y Auditoría (CAR-09, CAR-13, RNF-3)

| ID         | Título                                           | Historia de Usuario                                                                                                                                                                         | Dependencias     |
| :--------- | :----------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------- |
| **HU-01**  | Crear cuentas de personal interno                | Como **superadministrador**, quiero crear cuentas de personal interno asignándoles un rol específico, para habilitar su acceso a los módulos correspondientes.                              | _Ninguna_        |
| **HU-02**  | Desactivar cuentas de personal interno           | Como **superadministrador**, quiero desactivar cuentas de personal interno, para revocar el acceso a quienes finalicen su vinculación con el centro.                                        | Requiere: #1     |
| **HU-02B** | Reactivar cuentas de personal interno            | Como **superadministrador**, quiero reactivar cuentas de personal interno previamente desactivadas, para restablecer el acceso a quienes retomen su vinculación con el centro.              | Requiere: #1, #2 |
| **HU-03**  | Configurar segundo factor de autenticación (MFA) | Como **usuario autenticado**, quiero configurar un segundo factor de autenticación (MFA) en mi cuenta, para proteger mi inicio de sesión frente a accesos no autorizados.                   | Requiere: #1     |
| **HU-04**  | Registro de auditoría de inicios de sesión       | Como **superadministrador**, quiero consultar el registro de inicios de sesión exitosos o fallidos con marca temporal e identificador de usuario, para auditar los accesos a la plataforma. | Requiere: #1     |
| **HU-05**  | Historial y trazabilidad de cambios en datos     | Como **superadministrador**, quiero consultar el historial de creación o modificación de datos con marca temporal e identificador de autor, para verificar la trazabilidad de la operación. | Requiere: #1     |

---

### Bloque 2: Configuración de la Oferta Académica (CAR-08)

| ID        | Título                                              | Historia de Usuario                                                                                                                                                                  | Dependencias     |
| :-------- | :-------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- |
| **HU-06** | Registro de programas formativos y requisitos       | Como **personal administrativo**, quiero registrar programas formativos definiendo sus requisitos de ingreso, para estructurar el catálogo educativo del centro.                     | Requiere: #1     |
| **HU-07** | Definición de indicadores de desempeño cualitativos | Como **personal administrativo**, quiero definir los indicadores de desempeño de cada programa formativo, para estandarizar los criterios de evaluación cualitativa.                 | Requiere: #6     |
| **HU-08** | Creación de grupos, horarios, salones y cupos       | Como **personal administrativo**, quiero crear grupos por programa configurando su salón, horario de clase con límite de cupos, para establecer la capacidad operativa de la oferta. | Requiere: #6     |
| **HU-09** | Asignación de educador titular a grupos             | Como **personal administrativo**, quiero asignar un educador titular a cada grupo creado, para vincular al responsable académico de las sesiones.                                    | Requiere: #1, #8 |

---

### Bloque 3: Registro, Matrícula y Credenciales del Estudiante (CAR-01, CAR-02, CAR-03, RNF-5)

| ID        | Título                                               | Historia de Usuario                                                                                                                                                                                                                                                                      | Dependencias  |
| :-------- | :--------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ |
| **HU-10** | Registro de aspirante y matrícula en línea           | Como **aspirante**, quiero registrar mis datos personales otorgando el consentimiento de tratamiento de datos conforme a la Ley 1581 de 2012 e inscribirme en un grupo disponible validando en tiempo real el cupo y los requisitos del programa, para formalizar mi matrícula en línea. | Requiere: #8  |
| **HU-11** | Envío de credenciales iniciales por correo           | Como **estudiante matriculado**, quiero recibir por correo electrónico mi usuario con una clave temporal tras completar la inscripción, para obtener mis credenciales iniciales de ingreso.                                                                                              | Requiere: #10 |
| **HU-12** | Cambio obligatorio de clave temporal en primer login | Como **estudiante matriculado**, quiero cambiar obligatoriamente mi clave temporal en el primer inicio de sesión bajo la política de seguridad, para activar el acceso definitivo a mi cuenta.                                                                                           | Requiere: #11 |
| **HU-13** | Actualización autónoma de datos del estudiante       | Como **estudiante autenticado**, quiero actualizar autónomamente mis datos personales desde mi perfil, para mantener vigente mi información de contacto.                                                                                                                                 | Requiere: #12 |

---

### Bloque 4: Seguimiento Académico del Educador (CAR-06, CAR-07)

| ID        | Título                                                | Historia de Usuario                                                                                                                                                      | Dependencias      |
| :-------- | :---------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------- |
| **HU-14** | Consulta de grupos y estudiantes a cargo del educador | Como **educador**, quiero consultar mis grupos asignados con su listado de estudiantes matriculados, para identificar a los participantes a mi cargo.                    | Requiere: #9, #10 |
| **HU-15** | Registro de asistencia diaria por sesión              | Como **educador**, quiero registrar la asistencia de los estudiantes por sesión de clase, para llevar el control diario de participación del grupo.                      | Requiere: #14     |
| **HU-16** | Reporte automático de comportamiento de asistencia    | Como **educador**, quiero generar el reporte automático sobre el comportamiento de asistencia de un grupo, para evaluar la regularidad de participación estudiantil.     | Requiere: #15     |
| **HU-17** | Registro de evaluación cualitativa por estudiante     | Como **educador**, quiero registrar la evaluación cualitativa de cada estudiante según los indicadores predefinidos del programa, para documentar su progreso formativo. | Requiere: #7, #14 |

---

### Bloque 5: Portal de Consulta y Notificaciones del Estudiante (CAR-04, CAR-05)

| ID        | Título                                                 | Historia de Usuario                                                                                                                                                                                       | Dependencias       |
| :-------- | :----------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------- |
| **HU-18** | Portal del estudiante: consulta de matrícula y horario | Como **estudiante autenticado**, quiero consultar en mi portal los detalles operativos de mi matrícula vigente (programa, grupo, docente, salón, horario), para conocer la programación de mis clases.    | Requiere: #9, #12  |
| **HU-19** | Portal del estudiante: consulta de avance cualitativo  | Como **estudiante autenticado**, quiero consultar en mi portal mis calificaciones cualitativas desglosadas por indicador de desempeño, para revisar mi avance académico.                                  | Requiere: #12, #17 |
| **HU-20** | Notificaciones por correo de eventos y horarios        | Como **estudiante matriculado**, quiero recibir notificaciones automáticas por correo sobre fechas importantes, recordatorios de clase o cambios de horario, para asistir puntualmente a mis sesiones.    | Requiere: #10      |
| **HU-21** | Notificación por correo de actualización evaluativa    | Como **estudiante matriculado**, quiero recibir una notificación automática por correo cuando se registre una actualización en mi evaluación cualitativa, para conocer al instante mi progreso académico. | Requiere: #17      |

---

### Bloque 6: Consultas, Exportación y Dashboards Administrativos (CAR-10, CAR-11, CAR-12)

| ID        | Título                                              | Historia de Usuario                                                                                                                                                                                                                        | Dependencias       |
| :-------- | :-------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------- |
| **HU-22** | Filtros demográficos y académicos de estudiantes    | Como **personal administrativo**, quiero filtrar el listado de estudiantes matriculados según criterios demográficos o académicos (programa, grupo, género, dirección, barrio, ciudad), para segmentar la población en tablas organizadas. | Requiere: #10      |
| **HU-23** | Exportación de listas en Excel, PDF y CSV           | Como **personal administrativo**, quiero exportar la tabla filtrada de estudiantes en formato Excel (.xlsx), PDF (.pdf) o CSV (.csv), para distribuir informes oficiales sin consolidación manual.                                         | Requiere: #22      |
| **HU-24** | Dashboard dinámico de volumen de matrícula          | Como **personal administrativo**, quiero visualizar el dashboard dinámico de matrícula segmentado por programa, grupo o género, para monitorear en tiempo real el volumen de inscritos.                                                    | Requiere: #10      |
| **HU-25** | Dashboard geográfico de cobertura territorial       | Como **personal administrativo**, quiero visualizar el dashboard geográfico de estudiantes por barrio o ciudad de origen, para analizar la cobertura territorial del centro.                                                               | Requiere: #10      |
| **HU-26** | Dashboard operativo de capacidad y recursos activos | Como **personal administrativo**, quiero visualizar el dashboard operativo de programas con el total de estudiantes, educadores o grupos activos, para supervisar la capacidad instalada del centro.                                       | Requiere: #9, #10  |
| **HU-27** | Dashboard de asistencia y permanencia mensual       | Como **personal administrativo**, quiero visualizar el dashboard de asistencia con promedios mensuales comparativos por grupo, programa o educador, para monitorear la permanencia estudiantil.                                            | Requiere: #15      |
| **HU-28** | Dashboard de logro formativo y evaluaciones         | Como **personal administrativo**, quiero visualizar el dashboard de evaluaciones con el desempeño cualitativo por programa, grupo o nivel de avance, para evaluar el logro formativo general.                                              | Requiere: #17      |
| **HU-29** | Dashboard de deserción y comparativa de retención   | Como **personal administrativo**, quiero visualizar el dashboard de deserción comparando el abandono entre programas o frente al periodo anterior, para detectar caídas de retención a tiempo.                                             | Requiere: #10, #15 |
