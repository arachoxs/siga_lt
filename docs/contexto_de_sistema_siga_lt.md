# CONTEXTO DEL SISTEMA: PROYECTO SIGA-LT

> **Instrucción:** Este documento constituye la fuente única de verdad (Single Source of Truth) sobre la visión, el alcance, los roles, las reglas de negocio y las restricciones técnicas del **Sistema Integral de Gestión Académica del Centro Cultural Lucy Tejada (SIGA-LT)**. Utiliza este contexto para responder consultas, diseñar arquitectura, escribir código, redactar historias de usuario, generar casos de prueba o validar requerimientos, respetando estrictamente los límites y exclusiones aquí definidos.

## 1. FICHA TÉCNICA Y PROPÓSITO DEL PROYECTO

* **Nombre del Sistema:** Sistema Integral de Gestión Académica del Centro Cultural Lucy Tejada (**SIGA-LT**).

* **Equipo de Desarrollo:** arachoxs y vor7ex

* **Versión del Documento Base:** 1.0 (22 de septiembre de 2026).

* **Propósito del Sistema:** Plataforma web integral para modernizar, centralizar y automatizar la gestión académica y administrativa del CCLT. Reemplaza el uso de la plataforma de la Alcaldía de Pereira para matrículas/registros y elimina el seguimiento manual/fragmentado de asistencia, calificaciones y reportes estadísticos.

### 1.1. Oferta Académica del CCLT (Los 7 Programas Oficiales)

El sistema administra la oferta formativa de exactamente **siete (7) programas culturales (mas programas pueden ser agregados en el futuro)**:

1. Laboratorio de Artes Visuales

2. Danza

3. Teatro

4. Cuerdas Pulsadas

5. Cuerdas Sinfónicas

6. Banda Músico Marcial

7. Coros

## 2. OBJETIVOS DE NEGOCIO Y CRITERIOS DE ÉXITO

| ID | Objetivo de Negocio | Criterio de Éxito Medible | 
| ----- | ----- | ----- | 
| **ON-1** | Centralizar la información de estudiantes, educadores y programas formativos en un solo sistema (eliminar dependencia de registros físicos y de la Alcaldía de Pereira). | Registro, matrícula y administración básica operan íntegramente en la plataforma propia. | 
| **ON-2** | Monitorear en tiempo real la participación de los estudiantes en cada programa, con seguimiento preciso de asistencia y progreso académico. | Asistencia y evaluación cualitativa de cada grupo registradas en el sistema; cada estudiante consulta su avance en línea. | 
| **ON-3** | Reducir el tiempo y esfuerzo de reportes manuales mediante generación automática de reportes personalizados con datos estadísticos y análisis. | Los reportes se generan y exportan (Excel, PDF, CSV) desde el sistema, sin consolidación manual. | 
| **ON-4** | Ofrecer visualización clara y en tiempo real de datos clave mediante dashboards interactivos con gráficas, métricas y resúmenes ejecutivos. | Los seis (6) dashboards definidos operan con información actualizada y filtrable. | 
| **ON-5** | Facilitar el acceso de la comunidad pereirana a los procesos educativos y culturales del centro. | Registro, inscripción y consulta académica se realizan íntegramente en línea. | 

## 3. ROLES DEL SISTEMA, ACTORES Y RESPONSABILIDADES

El sistema implementa Control de Acceso Basado en Roles (**RBAC**). Ningún usuario puede ver o modificar información fuera de la competencia de su función (**CAR-13**).

### 3.1. Roles Operativos (Usuarios del Sistema)

#### A. Superadministrador

* **Naturaleza del Rol:** Rol técnico designado por el CCLT. Su cuenta inicial se crea durante la instalación del sistema.

* **Método de Obtención de Cuenta:** Creado en el despliegue/instalación inicial.

* **Funcionalidades y Permisos en el Sistema:**

  * Aprovisionamiento de cuentas: Crear cuentas para **Educadores** y **Personal Administrativo** (**CAR-09**).

  * Actualización y desactivación de cuentas de personal administrativo y educadores (**CAR-09**).

  * Supervisión y auditoría: Acceso a los registros de auditoría (logs de inicios de sesión exitosos/fallidos y trazabilidad de creación/modificación de datos con usuario, fecha y hora) (**CAR-13**, **RNF-3**).

* **Responsabilidades en el Proyecto:** Aprovisionar cuentas y roles; supervisar los registros de auditoría.

#### B. Personal Administrativo

* **Naturaleza del Rol:** Usuarios encargados de la operación administrativa, planeación, configuración académica y análisis de datos del CCLT.

* **Método de Obtención de Cuenta:** Creada exclusivamente por el Superadministrador (no existe autorregistro para este rol) (**CAR-09**).

* **Funcionalidades y Permisos en el Sistema:**

  * **Configuración de la Oferta Académica (CAR-08):** Crear y configurar programas, grupos, horarios, salones, cupos máximos, docentes asignados e indicadores de desempeño predefinidos. *(Nota: Esta configuración es la base obligatoria para que funcionen las matrículas, consultas y reportes).*

  * **Consulta y Filtrado Avanzado (CAR-10):** Consultar listados detallados de estudiantes matriculados (nombre, documento, programa, grupo, género, dirección y ciudad de origen) aplicando filtros combinables por:

    * Programa

    * Grupo

    * Dirección

    * Barrio o zona

    * Ciudad

    * Género

  * **Exportación de Reportes (CAR-11):** Visualizar información filtrada en tablas organizadas y exportarla en formatos `.xlsx` (Excel), `.pdf` (PDF) y `.csv` (CSV) para apoyar la asignación de recursos y planeación de eventos.

  * **Visualización de Dashboards (CAR-12):** Acceso e interacción con los 6 dashboards dinámicos en tiempo real (Matrícula, Geográfico, Asistencia, Desempeño, Programas y Deserción).

* **Responsabilidades en el Proyecto:** Validar requerimientos y prototipos; suministrar la información vigente de programas, grupos, horarios, salones, cupos, docentes e indicadores.

#### C. Educador (Docente)

* **Naturaleza del Rol:** Usuarios encargados de impartir formación artística y realizar el seguimiento académico de sus grupos asignados.

* **Método de Obtención de Cuenta:** Creada exclusivamente por el Superadministrador (**CAR-09**) y vinculado a grupos/programas por el Personal Administrativo (**CAR-08**).

* **Funcionalidades y Permisos en el Sistema:**

  * **Visualización de Carga Académica (CAR-06):** Acceso restringido únicamente a sus programas, grupos y listado de estudiantes asignados.

  * **Gestión de Asistencia (CAR-06):** Registrar la asistencia de los estudiantes en cada sesión de sus grupos y generar/consultar reportes automáticos del comportamiento de asistencia de cada grupo.

  * **Evaluación Cualitativa (CAR-07):** Registrar evaluaciones cualitativas individuales por estudiante basadas estrictamente en los indicadores de desempeño predefinidos por el centro.

* **Responsabilidades en el Proyecto:** Validar los flujos de registro de asistencia y evaluación cualitativa; participar en pruebas de aceptación.

#### D. Estudiante (Usuario Final / Aspirante)

* **Naturaleza del Rol:** Ciudadanos/miembros de la comunidad que se inscriben y cursan programas formativos en el CCLT.

* **Método de Obtención de Cuenta:** Autorregistro en línea y generación automática de credenciales tras matrícula exitosa (**CAR-01**, **CAR-02**, **CAR-03**).

* **Funcionalidades y Permisos en el Sistema:**

  * **Registro en Línea y Gestión de Perfil (CAR-01):** Registro inicial ingresando datos personales (nombre completo, documento de identidad, fecha de nacimiento, datos de contacto y dirección) y aceptación de tratamiento de datos personales (por el titular o representante legal si es menor de edad). Una vez autenticado, puede actualizar autónomamente su información personal.

  * **Inscripción / Matrícula en Línea (CAR-02):** Inscribirse a cualquiera de los 7 programas formativos, sujeto a validación en tiempo real de disponibilidad de cupos y cumplimiento de requisitos del programa.

  * **Gestión de Credenciales (CAR-03):** Recibir por correo electrónico su usuario y clave temporal tras una matrícula exitosa, y realizar el cambio obligatorio de contraseña en el primer inicio de sesión cumpliendo la política de seguridad.

  * **Portal de Consulta Académica (CAR-04):** Consultar en línea su matrícula vigente, docente asignado, grupo asignado, salón, horarios de clase y su avance académico (calificaciones cualitativas basadas en indicadores de desempeño).

  * **Recepción de Notificaciones (CAR-05):** Recibir correos automáticos sobre fechas importantes, cambios de horario, recordatorios de clases y actualizaciones de su progreso académico.

* **Responsabilidades en el Proyecto:** Probar flujos de registro, matrícula y consulta; reportar observaciones de usabilidad.

|  | Stakeholder Académico |  | 

## 4. ESPECIFICACIÓN DETALLADA DE CARACTERÍSTICAS (CAR-01 a CAR-13)

| ID | Característica | Prioridad | Release | Objetivos Asociados | Reglas Funcionales Clave | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| **CAR-01** | Registro del estudiante | Alta | 1.0 | ON-1, ON-5 | Captura: nombre completo, documento de identidad, fecha de nacimiento, contacto y dirección. Permite edición autónoma una vez autenticado. Debe incluir captura de consentimiento de datos (Ley 1581). | 
| **CAR-02** | Inscripción con cupos | Alta | 1.0 | ON-1, ON-5 | Matrícula en línea en los 7 programas. Validación en tiempo real de cupos disponibles y requisitos del programa antes de confirmar. | 
| **CAR-03** | Credenciales de acceso | Alta | 1.0 | ON-1, ON-5 | Se dispara tras matrícula exitosa. Envía por email usuario y clave temporal. Exige cambio obligatorio en el primer login bajo política de seguridad (longitud mínima, caracteres especiales, mayúsculas y números). | 
| **CAR-04** | Portal de consulta | Alta | 2.0 | ON-2, ON-5 | Vista del estudiante: matrícula vigente, docente, grupo, salón, horarios y avance académico con calificaciones cualitativas por indicadores. | 
| **CAR-05** | Notificaciones | Media | 2.0 | ON-2, ON-5 | Envío automático unidireccional (vía email) de: fechas importantes, cambios de horario, recordatorios de clases y actualizaciones de progreso académico. | 
| **CAR-06** | Asistencia y reportes | Alta | 2.0 | ON-2, ON-3 | Vista del educador de sus programas, grupos y estudiantes. Toma de asistencia y generación de reportes automáticos del comportamiento de asistencia por grupo. | 
| **CAR-07** | Evaluación cualitativa | Alta | 2.0 | ON-2 | El educador registra evaluación cualitativa por estudiante usando indicadores predefinidos por el CCLT (no usa notas numéricas tradicionales). | 
| **CAR-08** | Oferta académica *(Implícita)* | Alta | 1.0 | ON-1, ON-2 | Módulo administrativo para parametrizar programas, grupos, horarios, salones, cupos, docentes asignados e indicadores de desempeño. Es prerrequisito operativo del sistema. | 
| **CAR-09** | Gestión de cuentas y roles *(Implícita)* | Alta | 1.0 | ON-1 | Exclusivo del Superadministrador (creado en instalación). Crea, actualiza y desactiva cuentas de educadores y administrativos, asignando roles y permisos. | 
| **CAR-10** | Consulta y filtros | Alta | 3.0 | ON-1, ON-3 | Listado administrativo de matriculados (nombre, documento, programa, grupo, género, dirección, ciudad de origen). Filtros por: programa, grupo, dirección, barrio/zona, ciudad y género. | 
| **CAR-11** | Reportes exportables | Alta | 3.0 | ON-3 | Visualización de datos filtrados en tablas organizadas y exportación directa a Excel (`.xlsx`), PDF (`.pdf`) y CSV (`.csv`). | 
| **CAR-12** | Dashboards | Alta | 3.0 | ON-4 | Seis (6) paneles interactivos y filtrables en tiempo real (ver desglose en Sección 5). | 
| **CAR-13** | Acceso y auditoría | Alta | 1.0 | ON-1 | Autenticación, control de acceso por roles/permisos (RBAC), MFA y bitácora de auditoría (logins exitosos/fallidos, creación y modificación de datos con usuario, fecha y hora). | 

## 5. ESPECIFICACIÓN DE LOS 6 DASHBOARDS DINÁMICOS (CAR-12)

El agente IA debe considerar que el módulo de inteligencia de negocios / analítica administrativa consta exactamente de estos **6 dashboards interactivos**:

1. **Dashboard de Matrícula:** Cantidad y proporción de estudiantes inscritos desglosados por programa, grupo y género.

2. **Dashboard Geográfico:** Distribución espacial/demográfica de los estudiantes por barrio/zona o ciudad de origen.

3. **Dashboard de Asistencia:** Promedio de asistencia desglosado por grupo, programa y educador, incluyendo comparativas mensuales.

4. **Dashboard de Desempeño (Evaluaciones):** Resultados de la evaluación cualitativa agrupados por grupo, programa y nivel de avance alcanzado.

5. **Dashboard de Programas:** Resumen operativo de capacidad con el total de estudiantes activos, educadores activos y grupos activos por programa.

6. **Dashboard de Deserción:** Métricas de abandono estudiantil comparadas frente al periodo académico anterior y comparativas de retención/abandono entre los distintos programas.

## 6. REQUERIMIENTOS NO FUNCIONALES Y RESTRICCIONES TÉCNICAS (RNF)

Estos atributos rigen el diseño desde el **Release 1.0**, aplican transversalmente a todo el sistema y se consolidan en el **Release 3.0**:

* **RNF-1 (Rendimiento y Escalabilidad):**

  * Soportar mínimo **200 usuarios concurrentes** sin degradación de rendimiento.

  * Tiempos de respuesta **inferiores a 3–4 segundos** en operaciones críticas (inicio de sesión, consultas, generación de reportes).

  * Arquitectura con capacidad de escalamiento horizontal para absorber crecimiento de datos/usuarios y adición de nuevos programas.

* **RNF-2 (Disponibilidad, Tolerancia a Fallos y Entornos):**

  * Uptime del **99,9%** (excluyendo ventanas de mantenimiento programado).

  * **Aislamiento de fallos:** Un error puntual en un módulo secundario (ej. caída del generador de reportes PDF/Excel) NO debe afectar la disponibilidad del resto de la plataforma (ej. login o toma de asistencia).

  * **DRP (Disaster Recovery Plan):** Respaldos automáticos de base de datos y procedimientos de restauración rápida.

  * **Entorno de Staging:** Existencia obligatoria de un entorno de preproducción idéntico a producción para validar cambios antes de publicarlos.

* **RNF-3 (Seguridad de la Información):**

  * Almacenamiento de contraseñas mediante algoritmos de hash criptográfico seguro: **bcrypt, PBKDF2 o Argon2** (nunca en texto plano ni hashes débiles como MD5/SHA1).

  * Tráfico cifrado de extremo a extremo mediante certificados **SSL/TLS (HTTPS)**.

  * Autenticación Multifactor (**MFA**) y control de acceso estricto basado en roles (**RBAC**).

  * Registro inmutable de auditoría (inicios de sesión exitosos/fallidos, altas y modificaciones de registros con estampa de tiempo y autor).

* **RNF-4 (Usabilidad, Accesibilidad y Compatibilidad):**

  * Diseño web **100% responsivo** adaptable a teléfonos móviles, tablets y computadores de escritorio.

  * Cumplimiento del estándar de accesibilidad **WCAG 2.1** (soporte para discapacidades visuales, auditivas, motoras o cognitivas).

  * Compatibilidad garantizada en navegadores **Chrome, Firefox, Edge y Safari** (versiones estables actuales) sobre sistemas operativos **Windows, macOS, Linux, iOS y Android** (sin requerir instalación de plugins ni software adicional).

* **RNF-5 (Cumplimiento Legal y Normativo - Colombia):**

  * Cumplimiento estricto de la **Ley Estatutaria 1581 de 2012** y el **Decreto 1377 de 2013** (Protección de Datos Personales / Habeas Data en Colombia).

  * Publicación visible y accesible de Aviso de Privacidad y Términos de Uso.

  * **Regla Especial para Menores de Edad:** Dado que el CCLT atiende población infantil y juvenil, el formulario de registro debe capturar explícitamente el consentimiento del titular (si es mayor de edad) o de su **representante legal / acudiente** (si es menor de edad).

* **RNF-6 (Mantenibilidad y Calidad de Software):**

  * Código limpio, documentado, estructurado con buenas prácticas, nombres semánticos claros y control de versiones en **Git**.

  * Suite de **pruebas automatizadas** para garantizar la estabilidad en cada despliegue o actualización.

* **RNF-7 (Capacitación y Soporte):**

  * Entrega de manuales técnicos, manual de administración y manuales de usuario diferenciados por rol.

  * Ejecución de sesiones de capacitación y acompañamiento durante un período de estabilización acordado tras la puesta en producción.

## 7. PLAN DE ENTREGAS (ROADMAP DE RELEASES)

| Release | Enfoque Principal | Características Incluidas | 
| ----- | ----- | ----- | 
| **Release 1.0** | **Núcleo Operativo:** Gestión de cuentas y roles, configuración de la oferta académica, registro de estudiantes, matrícula en línea con validación de cupos y seguridad/auditoría base. | `CAR-01`, `CAR-02`, `CAR-03`, `CAR-08`, `CAR-09`, `CAR-13` | 
| **Release 2.0** | **Gestión Académica:** Portal de consulta del estudiante, registro de asistencia docente, evaluación cualitativa y motor de notificaciones por correo. | `CAR-04`, `CAR-05`, `CAR-06`, `CAR-07` | 
| **Release 3.0** | **Información Administrativa y BI:** Consultas con filtros avanzados, exportación de reportes (Excel, PDF, CSV), los 6 dashboards dinámicos y consolidación final de pruebas de RNF. | `CAR-10`, `CAR-11`, `CAR-12` | 

## 8. LÍMITES Y EXCLUSIONES DEL SISTEMA (GUARDRAILS PARA EL AGENTE IA)

> **ADVERTENCIA CRÍTICA PARA EL AGENTE IA:** Las siguientes funcionalidades están **EXPRESAMENTE FUERA DEL ALCANCE** del proyecto (**EXC-1 a EXC-11**). El agente **NUNCA** debe proponer, diseñar tablas de base de datos, crear endpoints ni sugerir interfaces para estos elementos, a menos que el usuario indique explícitamente un cambio formal de alcance:

 1. **NO hay pagos ni facturación (`EXC-1`):** El sistema no maneja cobros de matrícula, pasarelas de pago, carritos de compra ni transacciones monetarias.

 2. **NO hay aplicaciones móviles nativas (`EXC-2`):** No se desarrollarán apps para iOS (App Store) ni Android (Play Store). Todo acceso móvil se hace vía navegador web responsivo (`RNF-4`).

 3. **NO hay integraciones en tiempo real con terceros (`EXC-3`):** SIGA-LT **no** se conecta mediante API ni Webhooks con la plataforma de la Alcaldía de Pereira ni con otros sistemas gubernamentales. Cualquier interoperabilidad externa se limita a exportar archivos `.xlsx`, `.pdf` o `.csv` (`CAR-11`).

 4. **NO hay migración de datos históricos (`EXC-4`):** No se construirán scripts ETL para migrar datos antiguos de la Alcaldía ni de archivos físicos pasados. El sistema inicia con la carga de la oferta vigente mediante el módulo de configuración (`CAR-08`).

 5. **NO es un LMS / Aula Virtual (`EXC-5`):** No incluye aulas virtuales, entrega de tareas, videoconferencias integradas, foros de discusión ni repositorios de material didáctico.

 6. **NO hay gestión de Recursos Humanos ni Nómina (`EXC-6`):** No maneja contratos laborales, liquidación de horas ni pagos a educadores o administrativos.

 7. **NO hay control de inventario físico (`EXC-7`):** No administra préstamos ni inventario de instrumentos musicales, vestuario o bienes del centro. El registro de salones es únicamente informativo para horarios y oferta académica.

 8. **NO es un portal web público / CMS (`EXC-8`):** No incluye páginas públicas de noticias, galerías fotográficas, blogs ni cartelera de difusión de eventos culturales.

 9. **NO hay chat ni mensajería bidireccional (`EXC-9`):** Los estudiantes no pueden enviar mensajes por dentro de la plataforma a los profesores ni viceversa. La comunicación del sistema es **exclusivamente unidireccional y automática** hacia el correo electrónico (`CAR-05`).

10. **NO incluye administración perpetua de servidores (`EXC-10`):** El equipo entrega el sistema desplegado en producción, el ambiente de staging y los manuales de operación, pero la operación continua de la infraestructura corre por cuenta del CCLT.

11. **NO incluye soporte técnico perpetuo (`EXC-11`):** El soporte del equipo desarrollador cubre únicamente el período de estabilización pactado tras la entrega.

## 9. CRITERIOS DE ACEPTACIÓN DEL PROYECTO (DEFINITION OF DONE)

Para que el sistema se considere completado y aprobado por el CCLT, debe superar los siguientes 6 criterios (`CA-1` a `CA-6`):

* **CA-1 (Pruebas de Aceptación de Usuario - UAT):** Protocolo de pruebas aprobado al **100%** sin defectos críticos ni bloqueantes en todos los flujos: registro, matrícula con validación de cupos, ciclo de clave temporal y cambio obligatorio, aprovisionamiento de cuentas, asistencia, evaluación cualitativa, filtros con exportación (Excel, PDF, CSV) y los 6 dashboards.

* **CA-2 (Pruebas de Carga y Estrés):** Verificación empírica del soporte de **200 usuarios concurrentes** y tiempos de respuesta **< 3–4 segundos** en operaciones críticas.

* **CA-3 (Verificación de Seguridad y Trazabilidad):** Comprobación de hashes seguros (`bcrypt`, `PBKDF2` o `Argon2`), cifrado HTTPS activo y registro íntegro de logs de auditoría (sesiones y cambios de datos con usuario, fecha y hora).

* **CA-4 (Verificación Legal):** Aviso de privacidad y términos publicados, con captura funcional y auditable del consentimiento del titular o representante legal (Ley 1581 de 2012 y Decreto 1377 de 2013).

* **CA-5 (Verificación de Accesibilidad y Responsividad):** Validación de conformidad con **WCAG 2.1** y correcta visualización/operación en computadores, tablets y smartphones.

* **CA-6 (Entregables de Ingeniería y Transferencia):** Sistema desplegado en producción y staging; repositorio Git documentado con pruebas automatizadas; manuales técnico, de administración y de usuario por rol; y sesiones de capacitación ejecutadas.