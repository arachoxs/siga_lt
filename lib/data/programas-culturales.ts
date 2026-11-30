export interface ProgramaCultural {
  id: string
  nombre: string
  descripcion: string
  rangoEdad: string
  cuposDisponibles: number
  cupoTotal: number
  imagenSrc: string
  imagenAlt: string
}

export const PROGRAMAS_CULTURALES: readonly ProgramaCultural[] = [
  {
    id: "artes-visuales",
    nombre: "Laboratorio de Artes Visuales",
    descripcion:
      "Exploración en dibujo, pintura, grabado y creación plástica en taller.",
    rangoEdad: "8 a 60 años",
    cuposDisponibles: 14,
    cupoTotal: 40,
    imagenSrc: "/images/artes-visuales.jpg",
    imagenAlt: "Pinceles y paleta en taller de artes visuales",
  },
  {
    id: "danza",
    nombre: "Danza",
    descripcion:
      "Formación en expresión corporal, ritmos folclóricos y danza contemporánea.",
    rangoEdad: "6 a 28 años",
    cuposDisponibles: 9,
    cupoTotal: 45,
    imagenSrc: "/images/danza.jpg",
    imagenAlt: "Intérpretes de danza contemporánea en escenario",
  },
  {
    id: "teatro",
    nombre: "Teatro",
    descripcion:
      "Técnica vocal, improvisación, puesta en escena y creación dramática.",
    rangoEdad: "10 a 45 años",
    cuposDisponibles: 11,
    cupoTotal: 35,
    imagenSrc: "/images/teatro.jpg",
    imagenAlt: "Escenario teatral iluminado con telón azul",
  },
  {
    id: "cuerdas-pulsadas",
    nombre: "Cuerdas Pulsadas",
    descripcion:
      "Práctica instrumental en guitarra, tiple y bandola dentro de ensambles.",
    rangoEdad: "9 a 50 años",
    cuposDisponibles: 6,
    cupoTotal: 30,
    imagenSrc: "/images/cuerdas-pulsadas.jpg",
    imagenAlt: "Músico interpretando guitarra acústica",
  },
  {
    id: "cuerdas-sinfonicas",
    nombre: "Cuerdas Sinfónicas",
    descripcion:
      "Iniciación y repertorio sinfónico en violín, viola, violonchelo y contrabajo.",
    rangoEdad: "7 a 26 años",
    cuposDisponibles: 5,
    cupoTotal: 32,
    imagenSrc: "/images/cuerdas-sinfonicas.jpg",
    imagenAlt: "Detalle de instrumento de cuerda sinfónica",
  },
  {
    id: "banda-musico-marcial",
    nombre: "Banda Músico Marcial",
    descripcion:
      "Formación en vientos, percusión sinfónica y marcha para presentaciones cívicas.",
    rangoEdad: "10 a 22 años",
    cuposDisponibles: 16,
    cupoTotal: 50,
    imagenSrc: "/images/banda-marcial.jpg",
    imagenAlt: "Tambor y percusión de banda músico marcial",
  },
  {
    id: "coros",
    nombre: "Coros",
    descripcion:
      "Técnica respiratoria, afinación auditiva y repertorio coral polifónico.",
    rangoEdad: "7 a 65 años",
    cuposDisponibles: 18,
    cupoTotal: 55,
    imagenSrc: "/images/coros.jpg",
    imagenAlt: "Agrupación coral cantando en auditorio",
  },
]
