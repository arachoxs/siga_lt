import type { EstudianteMatriculadoMock } from "@/lib/mocks/siga-mock-data"

function escaparCsv(valor: string): string {
  const limpio = valor.replaceAll('"', '""')
  return `"${limpio}"`
}

export function generarCsvEstudiantes(
  estudiantes: readonly EstudianteMatriculadoMock[]
): string {
  const encabezados = [
    "Documento",
    "Nombre completo",
    "Correo",
    "Teléfono",
    "Edad",
    "Género",
    "Ciudad",
    "Barrio",
    "Dirección",
    "Programa",
    "Grupo",
    "Estado",
  ]
  const filas = estudiantes.map((e) =>
    [
      `${e.tipoDocumento} ${e.numeroDocumento}`,
      `${e.nombres} ${e.apellidos}`,
      e.correo,
      e.telefono,
      String(e.edad),
      e.genero,
      e.ciudad,
      e.barrio,
      e.direccion,
      e.programaNombre,
      e.grupoCodigo,
      e.estadoMatricula,
    ]
      .map(escaparCsv)
      .join(",")
  )
  return `\uFEFF${[encabezados.join(","), ...filas].join("\n")}`
}

export function generarExcelHtmlEstudiantes(
  estudiantes: readonly EstudianteMatriculadoMock[]
): string {
  const rows = estudiantes
    .map(
      (e) =>
        `<tr><td>${e.tipoDocumento} ${e.numeroDocumento}</td><td>${e.nombres} ${e.apellidos}</td><td>${e.programaNombre}</td><td>${e.grupoCodigo}</td><td>${e.genero}</td><td>${e.ciudad}</td><td>${e.barrio}</td><td>${e.direccion}</td><td>${e.estadoMatricula}</td></tr>`
    )
    .join("")
  return `<table><thead><tr><th>Documento</th><th>Estudiante</th><th>Programa</th><th>Grupo</th><th>Género</th><th>Ciudad</th><th>Barrio</th><th>Dirección</th><th>Estado</th></tr></thead><tbody>${rows}</tbody></table>`
}

export function descargarContenidoArchivo(
  contenido: string,
  nombreArchivo: string,
  mimeType: string
) {
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
    return
  }
  const blob = new Blob([contenido], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = nombreArchivo
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
