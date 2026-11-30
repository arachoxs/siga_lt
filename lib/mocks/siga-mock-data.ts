export type NivelCualitativo = 1 | 2 | 3 | 4

export interface NivelCualitativoMeta {
  valor: NivelCualitativo
  etiqueta: string
  descripcion: string
}

export const NIVELES_CUALITATIVOS: readonly NivelCualitativoMeta[] = [
  {
    valor: 1,
    etiqueta: "Bajo",
    descripcion: "Requiere acompañamiento continuo para alcanzar el indicador.",
  },
  {
    valor: 2,
    etiqueta: "Básico",
    descripcion: "Cumple los aspectos esenciales con apoyo del educador.",
  },
  {
    valor: 3,
    etiqueta: "Alto",
    descripcion: "Demuestra dominio constante y participación destacada.",
  },
  {
    valor: 4,
    etiqueta: "Superior",
    descripcion: "Sobresale por su autonomía, técnica y aporte al grupo.",
  },
] as const

export const NIVEL_ETIQUETA_MAP: Record<NivelCualitativo, string> = {
  1: "Bajo",
  2: "Básico",
  3: "Alto",
  4: "Superior",
}

export interface ProgramaCatalogoMock {
  id: string
  nombre: string
  descripcion: string
  edadMinima: number
  edadMaxima: number
  requisitosAdicionales: string
  cupoTotal: number
  cuposDisponibles: number
  activo: boolean
}

export const PROGRAMAS_CATALOGO_MOCK: readonly ProgramaCatalogoMock[] = [
  {
    id: "artes-visuales",
    nombre: "Laboratorio de Artes Visuales",
    descripcion:
      "Exploración en dibujo, pintura, grabado y creación plástica en taller.",
    edadMinima: 8,
    edadMaxima: 60,
    requisitosAdicionales: "Bitácora de dibujo y delantal de taller.",
    cupoTotal: 40,
    cuposDisponibles: 14,
    activo: true,
  },
  {
    id: "danza",
    nombre: "Danza",
    descripcion:
      "Formación en expresión corporal, ritmos folclóricos y danza contemporánea.",
    edadMinima: 6,
    edadMaxima: 28,
    requisitosAdicionales: "Ropa cómoda y calzado flexible para práctica.",
    cupoTotal: 45,
    cuposDisponibles: 9,
    activo: true,
  },
  {
    id: "teatro",
    nombre: "Teatro",
    descripcion:
      "Técnica vocal, improvisación, puesta en escena y creación dramática.",
    edadMinima: 10,
    edadMaxima: 45,
    requisitosAdicionales: "Disposición para trabajo corporal y escénico.",
    cupoTotal: 35,
    cuposDisponibles: 11,
    activo: true,
  },
  {
    id: "cuerdas-pulsadas",
    nombre: "Cuerdas Pulsadas",
    descripcion:
      "Práctica instrumental en guitarra, tiple y bandola dentro de ensambles.",
    edadMinima: 9,
    edadMaxima: 50,
    requisitosAdicionales: "Disponibilidad de instrumento propio o préstamo en sala.",
    cupoTotal: 30,
    cuposDisponibles: 6,
    activo: true,
  },
  {
    id: "cuerdas-sinfonicas",
    nombre: "Cuerdas Sinfónicas",
    descripcion:
      "Iniciación y repertorio sinfónico en violín, viola, violonchelo y contrabajo.",
    edadMinima: 7,
    edadMaxima: 26,
    requisitosAdicionales: "Audición diagnóstica inicial en el centro cultural.",
    cupoTotal: 32,
    cuposDisponibles: 5,
    activo: true,
  },
  {
    id: "banda-musico-marcial",
    nombre: "Banda Músico Marcial",
    descripcion:
      "Formación en vientos, percusión sinfónica y marcha para presentaciones cívicas.",
    edadMinima: 10,
    edadMaxima: 22,
    requisitosAdicionales: "Asistencia a ensayos los sábados en patio central.",
    cupoTotal: 50,
    cuposDisponibles: 16,
    activo: true,
  },
  {
    id: "coros",
    nombre: "Coros",
    descripcion:
      "Técnica respiratoria, afinación auditiva y repertorio coral polifónico.",
    edadMinima: 7,
    edadMaxima: 65,
    requisitosAdicionales: "Valoración de registro vocal en la primera sesión.",
    cupoTotal: 55,
    cuposDisponibles: 18,
    activo: true,
  },
] as const

export interface IndicadorMock {
  id: string
  programaId: string
  nombre: string
  descripcion: string
  activo: boolean
}

export const INDICADORES_MOCK: readonly IndicadorMock[] = [
  {
    id: "ind-av-1",
    programaId: "artes-visuales",
    nombre: "Manejo del trazo y composición espacial",
    descripcion: "Aplica proporción, perspectiva y equilibrio en composiciones.",
    activo: true,
  },
  {
    id: "ind-av-2",
    programaId: "artes-visuales",
    nombre: "Exploración cromática y técnicas mixtas",
    descripcion: "Combina pigmentos y texturas con intención expresiva.",
    activo: true,
  },
  {
    id: "ind-av-3",
    programaId: "artes-visuales",
    nombre: "Cuidado de materiales y trabajo en taller",
    descripcion: "Organiza sus herramientas y respeta los tiempos de producción.",
    activo: true,
  },
  {
    id: "ind-da-1",
    programaId: "danza",
    nombre: "Coordinación rítmica y disociación corporal",
    descripcion: "Sincroniza secuencias de movimiento con la estructura musical.",
    activo: true,
  },
  {
    id: "ind-da-2",
    programaId: "danza",
    nombre: "Alineación postural y manejo del espacio",
    descripcion: "Mantiene equilibrio y proyección escénica en desplazamientos.",
    activo: true,
  },
  {
    id: "ind-da-3",
    programaId: "danza",
    nombre: "Interpretación folclórica y contemporánea",
    descripcion: "Transmite intención artística y escucha grupal en montaje.",
    activo: true,
  },
  {
    id: "ind-te-1",
    programaId: "teatro",
    nombre: "Proyección vocal y articulación escénica",
    descripcion: "Utiliza respiración diafragmática y dicción clara en escena.",
    activo: true,
  },
  {
    id: "ind-te-2",
    programaId: "teatro",
    nombre: "Improvisación y escucha dramática",
    descripcion: "Responde con organicidad a las propuestas del elenco.",
    activo: true,
  },
  {
    id: "ind-cp-1",
    programaId: "cuerdas-pulsadas",
    nombre: "Pulsación y limpieza técnica",
    descripcion: "Ejecuta escalas y arpegios con precisión rítmica.",
    activo: true,
  },
  {
    id: "ind-cp-2",
    programaId: "cuerdas-pulsadas",
    nombre: "Lectura de partitura y ensamble andino",
    descripcion: "Acompaña repertorio tradicional en tiple, guitarra o bandola.",
    activo: true,
  },
  {
    id: "ind-cs-1",
    programaId: "cuerdas-sinfonicas",
    nombre: "Control de arco y afinación",
    descripcion: "Sostiene sonoridad estable y afinación justa en primera posición.",
    activo: true,
  },
  {
    id: "ind-cs-2",
    programaId: "cuerdas-sinfonicas",
    nombre: "Lectura a primera vista y dinámica orquestal",
    descripcion: "Sigue marcación de dirección y matices colectivos.",
    activo: true,
  },
  {
    id: "ind-bm-1",
    programaId: "banda-musico-marcial",
    nombre: "Embocadura, baqueteo y estabilidad del pulso",
    descripcion: "Mantiene tempo constante en marcha y repertorio sinfónico.",
    activo: true,
  },
  {
    id: "ind-bm-2",
    programaId: "banda-musico-marcial",
    nombre: "Disciplina de formación y lectura rítmica",
    descripcion: "Ejecuta evoluciones coreográficas con precisión grupal.",
    activo: true,
  },
  {
    id: "ind-co-1",
    programaId: "coros",
    nombre: "Respiración costo-diafragmática y afinación",
    descripcion: "Emite fraseos sostenidos dentro de su tesitura vocal.",
    activo: true,
  },
  {
    id: "ind-co-2",
    programaId: "coros",
    nombre: "Ensamble polifónico y dicción coral",
    descripcion: "Equilibra su cuerda vocal dentro del conjunto coral.",
    activo: true,
  },
] as const

export interface EducadorDirectorioMock {
  id: string
  nombreCompleto: string
  especialidad: string
  correo: string
}

export const EDUCADORES_DIRECTORIO_MOCK: readonly EducadorDirectorioMock[] = [
  {
    id: "edu-1",
    nombreCompleto: "Camila Andrea Morales Giraldo",
    especialidad: "Artes Visuales",
    correo: "camila.morales@siga.edu.co",
  },
  {
    id: "edu-2",
    nombreCompleto: "Julián Andrés Restrepo Cardona",
    especialidad: "Danza",
    correo: "julian.restrepo@siga.edu.co",
  },
  {
    id: "edu-3",
    nombreCompleto: "Valeria Ospina Gómez",
    especialidad: "Teatro",
    correo: "valeria.ospina@siga.edu.co",
  },
  {
    id: "edu-4",
    nombreCompleto: "Sebastián Mejía Duque",
    especialidad: "Cuerdas y Coros",
    correo: "sebastian.mejia@siga.edu.co",
  },
  {
    id: "edu-5",
    nombreCompleto: "Mariana Echeverri Londoño",
    especialidad: "Banda y Sinfónica",
    correo: "mariana.echeverri@siga.edu.co",
  },
] as const

export interface GrupoMock {
  id: string
  codigo: string
  programaId: string
  programaNombre: string
  nombre: string
  salon: string
  horario: string
  cupoMaximo: number
  matriculados: number
  educadorId: string
  educadorNombre: string
  periodo: string
  activo: boolean
}

export const GRUPOS_MOCK: readonly GrupoMock[] = [
  {
    id: "grp-av-1",
    codigo: "AV-2026-A",
    programaId: "artes-visuales",
    programaNombre: "Laboratorio de Artes Visuales",
    nombre: "Taller de Dibujo y Grabado Juvenil",
    salon: "Taller 204 - Segundo Piso",
    horario: "Martes y Jueves · 3:00 p. m. - 5:00 p. m.",
    cupoMaximo: 20,
    matriculados: 14,
    educadorId: "edu-1",
    educadorNombre: "Camila Andrea Morales Giraldo",
    periodo: "2026-2",
    activo: true,
  },
  {
    id: "grp-av-2",
    codigo: "AV-2026-B",
    programaId: "artes-visuales",
    programaNombre: "Laboratorio de Artes Visuales",
    nombre: "Pintura Experimental Adultos",
    salon: "Taller 204 - Segundo Piso",
    horario: "Sábados · 9:00 a. m. - 12:00 m.",
    cupoMaximo: 20,
    matriculados: 12,
    educadorId: "edu-1",
    educadorNombre: "Camila Andrea Morales Giraldo",
    periodo: "2026-2",
    activo: true,
  },
  {
    id: "grp-da-1",
    codigo: "DA-2026-A",
    programaId: "danza",
    programaNombre: "Danza",
    nombre: "Danza Folclórica Infantil",
    salon: "Sala de Danza 301",
    horario: "Lunes y Miércoles · 4:00 p. m. - 5:30 p. m.",
    cupoMaximo: 25,
    matriculados: 21,
    educadorId: "edu-2",
    educadorNombre: "Julián Andrés Restrepo Cardona",
    periodo: "2026-2",
    activo: true,
  },
  {
    id: "grp-da-2",
    codigo: "DA-2026-B",
    programaId: "danza",
    programaNombre: "Danza",
    nombre: "Danza Contemporánea Juvenil",
    salon: "Sala de Danza 302",
    horario: "Sábados · 2:00 p. m. - 4:30 p. m.",
    cupoMaximo: 20,
    matriculados: 20,
    educadorId: "edu-2",
    educadorNombre: "Julián Andrés Restrepo Cardona",
    periodo: "2026-2",
    activo: true,
  },
  {
    id: "grp-te-1",
    codigo: "TE-2026-A",
    programaId: "teatro",
    programaNombre: "Teatro",
    nombre: "Laboratorio Escénico",
    salon: "Sala Teatral 105",
    horario: "Miércoles y Viernes · 4:30 p. m. - 6:30 p. m.",
    cupoMaximo: 18,
    matriculados: 12,
    educadorId: "edu-3",
    educadorNombre: "Valeria Ospina Gómez",
    periodo: "2026-2",
    activo: true,
  },
  {
    id: "grp-cp-1",
    codigo: "CP-2026-A",
    programaId: "cuerdas-pulsadas",
    programaNombre: "Cuerdas Pulsadas",
    nombre: "Ensamble Andino Nivel I",
    salon: "Aula Musical 208",
    horario: "Martes y Jueves · 4:00 p. m. - 6:00 p. m.",
    cupoMaximo: 16,
    matriculados: 12,
    educadorId: "edu-4",
    educadorNombre: "Sebastián Mejía Duque",
    periodo: "2026-2",
    activo: true,
  },
  {
    id: "grp-cs-1",
    codigo: "CS-2026-A",
    programaId: "cuerdas-sinfonicas",
    programaNombre: "Cuerdas Sinfónicas",
    nombre: "Orquesta de Cuerdas Base",
    salon: "Auditorio Cámara 304",
    horario: "Lunes y Jueves · 5:00 p. m. - 7:00 p. m.",
    cupoMaximo: 18,
    matriculados: 14,
    educadorId: "edu-5",
    educadorNombre: "Mariana Echeverri Londoño",
    periodo: "2026-2",
    activo: true,
  },
  {
    id: "grp-bm-1",
    codigo: "BM-2026-A",
    programaId: "banda-musico-marcial",
    programaNombre: "Banda Músico Marcial",
    nombre: "Banda Sinfónica y Percusión",
    salon: "Patio Cultural y Sala 102",
    horario: "Sábados · 8:00 a. m. - 12:00 m.",
    cupoMaximo: 30,
    matriculados: 22,
    educadorId: "edu-5",
    educadorNombre: "Mariana Echeverri Londoño",
    periodo: "2026-2",
    activo: true,
  },
  {
    id: "grp-co-1",
    codigo: "CO-2026-A",
    programaId: "coros",
    programaNombre: "Coros",
    nombre: "Coro Polifónico Ciudad Pereira",
    salon: "Sala Coral 305",
    horario: "Miércoles y Viernes · 6:00 p. m. - 8:00 p. m.",
    cupoMaximo: 28,
    matriculados: 19,
    educadorId: "edu-4",
    educadorNombre: "Sebastián Mejía Duque",
    periodo: "2026-2",
    activo: true,
  },
] as const

export interface EstudianteMatriculadoMock {
  id: string
  tipoDocumento: "CC" | "TI" | "CE" | "RC"
  numeroDocumento: string
  nombres: string
  apellidos: string
  correo: string
  telefono: string
  fechaNacimiento: string
  edad: number
  genero: "Femenino" | "Masculino" | "No binario"
  departamento: string
  ciudad: string
  barrio: string
  direccion: string
  programaId: string
  programaNombre: string
  grupoId: string
  grupoCodigo: string
  acudienteNombre?: string
  acudienteDocumento?: string
  acudienteTelefono?: string
  estadoMatricula: "Activa" | "Retirada"
  fechaMatricula: string
  periodo: string
}

export const ESTUDIANTES_MATRICULADOS_MOCK: readonly EstudianteMatriculadoMock[] = [
  {
    id: "est-1",
    tipoDocumento: "TI",
    numeroDocumento: "1088342190",
    nombres: "Sofía",
    apellidos: "Castañeda Ríos",
    correo: "sofia.castaneda@siga.edu.co",
    telefono: "3124567890",
    fechaNacimiento: "2011-05-14",
    edad: 15,
    genero: "Femenino",
    departamento: "Risaralda",
    ciudad: "Pereira",
    barrio: "Álamos",
    direccion: "Cra. 27 #12-40",
    programaId: "artes-visuales",
    programaNombre: "Laboratorio de Artes Visuales",
    grupoId: "grp-av-1",
    grupoCodigo: "AV-2026-A",
    acudienteNombre: "Martha Lucía Ríos",
    acudienteDocumento: "42119834",
    acudienteTelefono: "3104459812",
    estadoMatricula: "Activa",
    fechaMatricula: "2026-08-04",
    periodo: "2026-2",
  },
  {
    id: "est-2",
    tipoDocumento: "CC",
    numeroDocumento: "1004678231",
    nombres: "Mateo",
    apellidos: "Buitrago Herrera",
    correo: "mateo.buitrago@correo.co",
    telefono: "3157891122",
    fechaNacimiento: "2003-11-02",
    edad: 22,
    genero: "Masculino",
    departamento: "Risaralda",
    ciudad: "Pereira",
    barrio: "Pinares",
    direccion: "Calle 11 #18-25",
    programaId: "cuerdas-pulsadas",
    programaNombre: "Cuerdas Pulsadas",
    grupoId: "grp-cp-1",
    grupoCodigo: "CP-2026-A",
    estadoMatricula: "Activa",
    fechaMatricula: "2026-08-05",
    periodo: "2026-2",
  },
  {
    id: "est-3",
    tipoDocumento: "TI",
    numeroDocumento: "1093561209",
    nombres: "Isabella",
    apellidos: "Marín Loaiza",
    correo: "isabella.marin@correo.co",
    telefono: "3145670021",
    fechaNacimiento: "2013-02-19",
    edad: 13,
    genero: "Femenino",
    departamento: "Risaralda",
    ciudad: "Dosquebradas",
    barrio: "La Pradera",
    direccion: "Transv. 9 #21-15",
    programaId: "danza",
    programaNombre: "Danza",
    grupoId: "grp-da-1",
    grupoCodigo: "DA-2026-A",
    acudienteNombre: "Carlos Andrés Marín",
    acudienteDocumento: "1088245109",
    acudienteTelefono: "3112290456",
    estadoMatricula: "Activa",
    fechaMatricula: "2026-08-06",
    periodo: "2026-2",
  },
  {
    id: "est-4",
    tipoDocumento: "CC",
    numeroDocumento: "1088319450",
    nombres: "Valentina",
    apellidos: "Gómez Arango",
    correo: "valentina.gomez@correo.co",
    telefono: "3209874410",
    fechaNacimiento: "2001-07-28",
    edad: 25,
    genero: "Femenino",
    departamento: "Risaralda",
    ciudad: "Pereira",
    barrio: "Centro",
    direccion: "Cra. 8 #22-34",
    programaId: "teatro",
    programaNombre: "Teatro",
    grupoId: "grp-te-1",
    grupoCodigo: "TE-2026-A",
    estadoMatricula: "Activa",
    fechaMatricula: "2026-08-06",
    periodo: "2026-2",
  },
  {
    id: "est-5",
    tipoDocumento: "TI",
    numeroDocumento: "1091223845",
    nombres: "Samuel",
    apellidos: "Quintero Vélez",
    correo: "samuel.quintero@correo.co",
    telefono: "3004128891",
    fechaNacimiento: "2010-09-10",
    edad: 16,
    genero: "Masculino",
    departamento: "Risaralda",
    ciudad: "Pereira",
    barrio: "Cuba",
    direccion: "Calle 71 #25-18",
    programaId: "banda-musico-marcial",
    programaNombre: "Banda Músico Marcial",
    grupoId: "grp-bm-1",
    grupoCodigo: "BM-2026-A",
    acudienteNombre: "Luz Adriana Vélez",
    acudienteDocumento: "42087412",
    acudienteTelefono: "3016671204",
    estadoMatricula: "Activa",
    fechaMatricula: "2026-08-07",
    periodo: "2026-2",
  },
  {
    id: "est-6",
    tipoDocumento: "CC",
    numeroDocumento: "1087990123",
    nombres: "Daniel",
    apellidos: "Cardona Salazar",
    correo: "daniel.cardona@correo.co",
    telefono: "3183349012",
    fechaNacimiento: "1998-04-03",
    edad: 28,
    genero: "No binario",
    departamento: "Risaralda",
    ciudad: "Santa Rosa de Cabal",
    barrio: "La Hermosa",
    direccion: "Calle 14 #12-09",
    programaId: "coros",
    programaNombre: "Coros",
    grupoId: "grp-co-1",
    grupoCodigo: "CO-2026-A",
    estadoMatricula: "Activa",
    fechaMatricula: "2026-08-08",
    periodo: "2026-2",
  },
  {
    id: "est-7",
    tipoDocumento: "TI",
    numeroDocumento: "1089441205",
    nombres: "Luciana",
    apellidos: "Bedoya Nieto",
    correo: "luciana.bedoya@correo.co",
    telefono: "3138810945",
    fechaNacimiento: "2012-06-21",
    edad: 14,
    genero: "Femenino",
    departamento: "Risaralda",
    ciudad: "Pereira",
    barrio: "Villa Olímpica",
    direccion: "Av. Las Américas #46-10",
    programaId: "cuerdas-sinfonicas",
    programaNombre: "Cuerdas Sinfónicas",
    grupoId: "grp-cs-1",
    grupoCodigo: "CS-2026-A",
    acudienteNombre: "Héctor Fabio Bedoya",
    acudienteDocumento: "10019283",
    acudienteTelefono: "3125548090",
    estadoMatricula: "Activa",
    fechaMatricula: "2026-08-09",
    periodo: "2026-2",
  },
  {
    id: "est-8",
    tipoDocumento: "CC",
    numeroDocumento: "1088294011",
    nombres: "Andrés Felipe",
    apellidos: "Ocampo Grisales",
    correo: "andres.ocampo@correo.co",
    telefono: "3164409281",
    fechaNacimiento: "1992-12-11",
    edad: 33,
    genero: "Masculino",
    departamento: "Risaralda",
    ciudad: "Pereira",
    barrio: "Boston",
    direccion: "Calle 28 #6-52",
    programaId: "artes-visuales",
    programaNombre: "Laboratorio de Artes Visuales",
    grupoId: "grp-av-2",
    grupoCodigo: "AV-2026-B",
    estadoMatricula: "Retirada",
    fechaMatricula: "2026-08-03",
    periodo: "2026-2",
  },
] as const

export interface LoginAuditMock {
  id: string
  fechaHora: string
  correo: string
  usuarioNombre: string
  rol: string
  resultado: "Exitoso" | "Fallido"
  metodo: "Contraseña" | "Contraseña + MFA"
  ipOrigen: string
}

export const LOGIN_AUDIT_MOCK: readonly LoginAuditMock[] = [
  {
    id: "log-1",
    fechaHora: "2026-11-28 19:42:10",
    correo: "superadmin@siga.edu.co",
    usuarioNombre: "Dirección General Cultural",
    rol: "Superadministrador",
    resultado: "Exitoso",
    metodo: "Contraseña + MFA",
    ipOrigen: "186.114.42.18",
  },
  {
    id: "log-2",
    fechaHora: "2026-11-28 18:15:33",
    correo: "educador@siga.edu.co",
    usuarioNombre: "Camila Andrea Morales Giraldo",
    rol: "Educador",
    resultado: "Exitoso",
    metodo: "Contraseña",
    ipOrigen: "190.85.112.94",
  },
  {
    id: "log-3",
    fechaHora: "2026-11-28 17:09:47",
    correo: "admin@siga.edu.co",
    usuarioNombre: "Coordinación Académica",
    rol: "Administrativo",
    resultado: "Fallido",
    metodo: "Contraseña",
    ipOrigen: "181.53.19.205",
  },
  {
    id: "log-4",
    fechaHora: "2026-11-28 17:10:12",
    correo: "admin@siga.edu.co",
    usuarioNombre: "Coordinación Académica",
    rol: "Administrativo",
    resultado: "Exitoso",
    metodo: "Contraseña",
    ipOrigen: "181.53.19.205",
  },
  {
    id: "log-5",
    fechaHora: "2026-11-27 16:28:04",
    correo: "estudiante@siga.edu.co",
    usuarioNombre: "Sofía Castañeda Ríos",
    rol: "Estudiante",
    resultado: "Exitoso",
    metodo: "Contraseña",
    ipOrigen: "191.95.88.14",
  },
] as const

export interface ClaseSesionMock {
  id: string
  grupoId: string
  fecha: string
  tema: string
}

export const CLASES_SESIONES_MOCK: readonly ClaseSesionMock[] = [
  {
    id: "cls-1",
    grupoId: "grp-av-1",
    fecha: "2026-11-19",
    tema: "Composición en carboncillo y contraste lumínico",
  },
  {
    id: "cls-2",
    grupoId: "grp-av-1",
    fecha: "2026-11-26",
    tema: "Introducción a monocopia y grabado en relieve",
  },
  {
    id: "cls-3",
    grupoId: "grp-av-2",
    fecha: "2026-11-21",
    tema: "Veladuras acrílicas y paleta análoga",
  },
] as const

export type EstadoAsistencia = "Presente" | "Ausente" | "Justificada"

export interface AsistenciaRegistroMock {
  claseId: string
  estudianteId: string
  estado: EstadoAsistencia
  motivo?: string
}

export const ASISTENCIA_MOCK: readonly AsistenciaRegistroMock[] = [
  { claseId: "cls-1", estudianteId: "est-1", estado: "Presente" },
  { claseId: "cls-2", estudianteId: "est-1", estado: "Presente" },
  { claseId: "cls-3", estudianteId: "est-8", estado: "Ausente", motivo: "Retiro voluntario" },
] as const

export interface EvaluacionEstudianteMock {
  id: string
  estudianteId: string
  grupoId: string
  indicadorId: string
  indicadorNombre: string
  nivel: NivelCualitativo
  observaciones: string
  fechaRegistro: string
  educadorNombre: string
}

export const EVALUACIONES_MOCK: readonly EvaluacionEstudianteMock[] = [
  {
    id: "ev-1",
    estudianteId: "est-1",
    grupoId: "grp-av-1",
    indicadorId: "ind-av-1",
    indicadorNombre: "Manejo del trazo y composición espacial",
    nivel: 4,
    observaciones:
      "Logra encuadres equilibrados en sus bocetos de estudio natural y aporta rigor en crítica grupal.",
    fechaRegistro: "2026-11-20",
    educadorNombre: "Camila Andrea Morales Giraldo",
  },
  {
    id: "ev-2",
    estudianteId: "est-1",
    grupoId: "grp-av-1",
    indicadorId: "ind-av-2",
    indicadorNombre: "Exploración cromática y técnicas mixtas",
    nivel: 3,
    observaciones:
      "Muestra avance sólido en mezclas terciarias; se recomienda continuar experimentando en grabado.",
    fechaRegistro: "2026-11-20",
    educadorNombre: "Camila Andrea Morales Giraldo",
  },
  {
    id: "ev-3",
    estudianteId: "est-1",
    grupoId: "grp-av-1",
    indicadorId: "ind-av-3",
    indicadorNombre: "Cuidado de materiales y trabajo en taller",
    nivel: 4,
    observaciones: "Mantiene orden ejemplar y colabora activamente con sus compañeros.",
    fechaRegistro: "2026-11-20",
    educadorNombre: "Camila Andrea Morales Giraldo",
  },
] as const

export interface NotificacionCorreoMock {
  id: string
  asunto: string
  destinatario: string
  fecha: string
  resumen: string
  tipo: "Matrícula" | "Evaluación" | "Horario"
}

export const NOTIFICACIONES_ESTUDIANTE_MOCK: readonly NotificacionCorreoMock[] = [
  {
    id: "not-1",
    asunto: "Publicación de evaluación cualitativa - Corte noviembre",
    destinatario: "sofia.castaneda@siga.edu.co",
    fecha: "2026-11-20 17:30",
    resumen:
      "La educadora Camila Morales registró tu seguimiento en 3 indicadores de Laboratorio de Artes Visuales.",
    tipo: "Evaluación",
  },
  {
    id: "not-2",
    asunto: "Confirmación de matrícula y asignación de grupo AV-2026-A",
    destinatario: "sofia.castaneda@siga.edu.co",
    fecha: "2026-08-04 10:14",
    resumen:
      "Tu inscripción al Taller de Dibujo y Grabado Juvenil fue confirmada en el Taller 204.",
    tipo: "Matrícula",
  },
  {
    id: "not-3",
    asunto: "Recordatorio de muestra abierta en Galería Lucy Tejada",
    destinatario: "sofia.castaneda@siga.edu.co",
    fecha: "2026-10-15 09:00",
    resumen: "Los trabajos del periodo 2026-2 se expondrán el último jueves del mes.",
    tipo: "Horario",
  },
] as const

export interface AnaliticaPeriodoMock {
  periodo: string
  totalMatriculados: number
  tasaAsistenciaGlobal: number
  tasaDesercion: number
  variacionDesercion: string
  porGenero: readonly { etiqueta: string; valor: number }[]
  porRangoEdad: readonly { etiqueta: string; valor: number }[]
  porZonaGeografica: readonly { zona: string; estudiantes: number }[]
  asistenciaMensual: readonly { mes: string; porcentaje: number }[]
  desempenoCualitativo: readonly { nivel: string; cantidad: number }[]
  desercionComparativa: readonly { programa: string; actual: number; anterior: number }[]
}

export const ANALITICA_PERIODOS_MOCK: Record<string, AnaliticaPeriodoMock> = {
  "2026-2": {
    periodo: "2026-2",
    totalMatriculados: 208,
    tasaAsistenciaGlobal: 88,
    tasaDesercion: 6.4,
    variacionDesercion: "-2.1 pp vs. 2026-1",
    porGenero: [
      { etiqueta: "Femenino", valor: 118 },
      { etiqueta: "Masculino", valor: 82 },
      { etiqueta: "No binario", valor: 8 },
    ],
    porRangoEdad: [
      { etiqueta: "6 - 11 años", valor: 54 },
      { etiqueta: "12 - 17 años", valor: 79 },
      { etiqueta: "18 - 28 años", valor: 48 },
      { etiqueta: "29+ años", valor: 27 },
    ],
    porZonaGeografica: [
      { zona: "Pereira - Centro y Álamos", estudiantes: 68 },
      { zona: "Pereira - Cuba", estudiantes: 46 },
      { zona: "Pereira - Pinares y Boston", estudiantes: 38 },
      { zona: "Dosquebradas", estudiantes: 37 },
      { zona: "Santa Rosa de Cabal", estudiantes: 19 },
    ],
    asistenciaMensual: [
      { mes: "Ago", porcentaje: 92 },
      { mes: "Sep", porcentaje: 89 },
      { mes: "Oct", porcentaje: 85 },
      { mes: "Nov", porcentaje: 87 },
    ],
    desempenoCualitativo: [
      { nivel: "Superior", cantidad: 64 },
      { nivel: "Alto", cantidad: 91 },
      { nivel: "Básico", cantidad: 41 },
      { nivel: "Bajo", cantidad: 12 },
    ],
    desercionComparativa: [
      { programa: "Artes Visuales", actual: 5.0, anterior: 7.5 },
      { programa: "Danza", actual: 6.2, anterior: 8.4 },
      { programa: "Teatro", actual: 7.1, anterior: 9.0 },
      { programa: "Cuerdas Pulsadas", actual: 4.5, anterior: 6.1 },
      { programa: "Cuerdas Sinfónicas", actual: 5.8, anterior: 7.2 },
      { programa: "Banda Marcial", actual: 8.0, anterior: 10.2 },
      { programa: "Coros", actual: 4.9, anterior: 6.8 },
    ],
  },
  "2026-1": {
    periodo: "2026-1",
    totalMatriculados: 186,
    tasaAsistenciaGlobal: 84,
    tasaDesercion: 8.5,
    variacionDesercion: "+0.6 pp vs. 2025-2",
    porGenero: [
      { etiqueta: "Femenino", valor: 104 },
      { etiqueta: "Masculino", valor: 76 },
      { etiqueta: "No binario", valor: 6 },
    ],
    porRangoEdad: [
      { etiqueta: "6 - 11 años", valor: 48 },
      { etiqueta: "12 - 17 años", valor: 71 },
      { etiqueta: "18 - 28 años", valor: 44 },
      { etiqueta: "29+ años", valor: 23 },
    ],
    porZonaGeografica: [
      { zona: "Pereira - Centro y Álamos", estudiantes: 61 },
      { zona: "Pereira - Cuba", estudiantes: 41 },
      { zona: "Pereira - Pinares y Boston", estudiantes: 35 },
      { zona: "Dosquebradas", estudiantes: 33 },
      { zona: "Santa Rosa de Cabal", estudiantes: 16 },
    ],
    asistenciaMensual: [
      { mes: "Feb", porcentaje: 88 },
      { mes: "Mar", porcentaje: 85 },
      { mes: "Abr", porcentaje: 82 },
      { mes: "May", porcentaje: 81 },
    ],
    desempenoCualitativo: [
      { nivel: "Superior", cantidad: 52 },
      { nivel: "Alto", cantidad: 79 },
      { nivel: "Básico", cantidad: 40 },
      { nivel: "Bajo", cantidad: 15 },
    ],
    desercionComparativa: [
      { programa: "Artes Visuales", actual: 7.5, anterior: 8.0 },
      { programa: "Danza", actual: 8.4, anterior: 8.9 },
      { programa: "Teatro", actual: 9.0, anterior: 8.5 },
      { programa: "Cuerdas Pulsadas", actual: 6.1, anterior: 6.8 },
      { programa: "Cuerdas Sinfónicas", actual: 7.2, anterior: 7.9 },
      { programa: "Banda Marcial", actual: 10.2, anterior: 9.6 },
      { programa: "Coros", actual: 6.8, anterior: 7.1 },
    ],
  },
} as const
