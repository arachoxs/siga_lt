import type { AppSupabaseClient } from '@/lib/supabase/types'
import { DomainError } from '@/lib/errors'
import {
  CreateProgramaInput,
  normalizarNombrePrograma,
} from './programas.schemas'

export const programasService = {
  /**
   * Registra un nuevo programa académico formativo previa validación de unicidad de nombre.
   */
  async createPrograma(supabase: AppSupabaseClient, input: CreateProgramaInput) {
    // 1. Sanitizar campos de texto
    const nombreLimpio = input.nombre.trim()
    const descripcionLimpia = input.descripcion.trim()
    const requisitosLimpios =
      input.requisitos_adicionales && input.requisitos_adicionales.trim().length > 0
        ? input.requisitos_adicionales.trim()
        : null

    // 2. Pre-verificar duplicados mediante normalización isomórfica
    const { data: programasExistentes, error: errorBusqueda } = await supabase
      .from('programa_academico')
      .select('id_programa, nombre')

    if (errorBusqueda) {
      throw new DomainError(
        'Error al verificar la disponibilidad del nombre del programa.',
        'DATABASE_ERROR',
        { cause: errorBusqueda }
      )
    }

    const nombreNormalizado = normalizarNombrePrograma(nombreLimpio)
    const yaExiste = programasExistentes?.some(
      (p) => normalizarNombrePrograma(p.nombre) === nombreNormalizado
    )

    if (yaExiste) {
      throw new DomainError(
        'Ya existe un programa académico con este nombre.',
        'PROGRAMA_ALREADY_EXISTS'
      )
    }

    // 3. Persistir el nuevo programa en la base de datos
    const { data: nuevoPrograma, error: errorInsert } = await supabase
      .from('programa_academico')
      .insert({
        nombre: nombreLimpio,
        descripcion: descripcionLimpia,
        edad_minima: typeof input.edad_minima === 'number' ? input.edad_minima : null,
        edad_maxima: typeof input.edad_maxima === 'number' ? input.edad_maxima : null,
        requisitos_adicionales: requisitosLimpios,
      })
      .select()
      .single()

    if (errorInsert) {
      const errorMsg = errorInsert.message?.toLowerCase() ?? ''
      const errorCode = (errorInsert as { code?: string }).code ?? ''

      if (
        errorCode === '23505' ||
        errorMsg.includes('uq_programa_academico_nombre') ||
        errorMsg.includes('duplicate key')
      ) {
        throw new DomainError(
          'Ya existe un programa académico con este nombre.',
          'PROGRAMA_ALREADY_EXISTS'
        )
      }

      if (errorCode === '23514' || errorMsg.includes('check constraint')) {
        throw new DomainError(
          'Los datos del programa no cumplen con las reglas institucionales.',
          'INVALID_PROGRAMA_DATA'
        )
      }

      throw new DomainError(
        'Error al registrar el programa académico en la base de datos.',
        'DATABASE_ERROR',
        { cause: errorInsert }
      )
    }

    if (!nuevoPrograma) {
      throw new DomainError(
        'No se pudo confirmar el registro del programa académico.',
        'DATABASE_ERROR'
      )
    }

    return nuevoPrograma
  },
}
