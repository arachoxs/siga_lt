export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      asistencia: {
        Row: {
          asistio: boolean
          id_clase: number
          id_matricula: number
          motivo_inasistencia: string | null
        }
        Insert: {
          asistio?: boolean
          id_clase: number
          id_matricula: number
          motivo_inasistencia?: string | null
        }
        Update: {
          asistio?: boolean
          id_clase?: number
          id_matricula?: number
          motivo_inasistencia?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asistencia_id_clase_fkey"
            columns: ["id_clase"]
            isOneToOne: false
            referencedRelation: "clase"
            referencedColumns: ["id_clase"]
          },
          {
            foreignKeyName: "asistencia_id_matricula_fkey"
            columns: ["id_matricula"]
            isOneToOne: false
            referencedRelation: "matricula"
            referencedColumns: ["id_matricula"]
          },
        ]
      }
      clase: {
        Row: {
          fecha: string
          hora_finalizacion: string
          hora_inicio: string
          id_clase: number
          id_educador: string
          id_grupo: number
        }
        Insert: {
          fecha: string
          hora_finalizacion: string
          hora_inicio: string
          id_clase?: never
          id_educador: string
          id_grupo: number
        }
        Update: {
          fecha?: string
          hora_finalizacion?: string
          hora_inicio?: string
          id_clase?: never
          id_educador?: string
          id_grupo?: number
        }
        Relationships: [
          {
            foreignKeyName: "clase_id_educador_fkey"
            columns: ["id_educador"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id_usuario"]
          },
          {
            foreignKeyName: "clase_id_educador_fkey"
            columns: ["id_educador"]
            isOneToOne: false
            referencedRelation: "vista_personal"
            referencedColumns: ["id_usuario"]
          },
          {
            foreignKeyName: "clase_id_grupo_fkey"
            columns: ["id_grupo"]
            isOneToOne: false
            referencedRelation: "grupo"
            referencedColumns: ["id_grupo"]
          },
        ]
      }
      direccion: {
        Row: {
          barrio: string
          departamento: string
          detalle: string | null
          direccion: string
          id_direccion: number
          id_usuario: string
          municipio: string
        }
        Insert: {
          barrio: string
          departamento: string
          detalle?: string | null
          direccion: string
          id_direccion?: never
          id_usuario: string
          municipio: string
        }
        Update: {
          barrio?: string
          departamento?: string
          detalle?: string | null
          direccion?: string
          id_direccion?: never
          id_usuario?: string
          municipio?: string
        }
        Relationships: [
          {
            foreignKeyName: "direccion_id_usuario_fkey"
            columns: ["id_usuario"]
            isOneToOne: true
            referencedRelation: "usuario"
            referencedColumns: ["id_usuario"]
          },
          {
            foreignKeyName: "direccion_id_usuario_fkey"
            columns: ["id_usuario"]
            isOneToOne: true
            referencedRelation: "vista_personal"
            referencedColumns: ["id_usuario"]
          },
        ]
      }
      educador_grupo: {
        Row: {
          id_educador: string
          id_grupo: number
        }
        Insert: {
          id_educador: string
          id_grupo: number
        }
        Update: {
          id_educador?: string
          id_grupo?: number
        }
        Relationships: [
          {
            foreignKeyName: "educador_grupo_id_educador_fkey"
            columns: ["id_educador"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id_usuario"]
          },
          {
            foreignKeyName: "educador_grupo_id_educador_fkey"
            columns: ["id_educador"]
            isOneToOne: false
            referencedRelation: "vista_personal"
            referencedColumns: ["id_usuario"]
          },
          {
            foreignKeyName: "educador_grupo_id_grupo_fkey"
            columns: ["id_grupo"]
            isOneToOne: false
            referencedRelation: "grupo"
            referencedColumns: ["id_grupo"]
          },
        ]
      }
      grupo: {
        Row: {
          codigo_grupo: string
          cupo_maximo: number
          fecha_finalizacion: string
          fecha_inicio: string
          fecha_limite_inscripcion: string
          horario: Json
          id_grupo: number
          id_programa: number
        }
        Insert: {
          codigo_grupo: string
          cupo_maximo: number
          fecha_finalizacion: string
          fecha_inicio: string
          fecha_limite_inscripcion: string
          horario?: Json
          id_grupo?: never
          id_programa: number
        }
        Update: {
          codigo_grupo?: string
          cupo_maximo?: number
          fecha_finalizacion?: string
          fecha_inicio?: string
          fecha_limite_inscripcion?: string
          horario?: Json
          id_grupo?: never
          id_programa?: number
        }
        Relationships: [
          {
            foreignKeyName: "grupo_id_programa_fkey"
            columns: ["id_programa"]
            isOneToOne: false
            referencedRelation: "programa_academico"
            referencedColumns: ["id_programa"]
          },
        ]
      }
      indicador: {
        Row: {
          activo: boolean
          codigo: string
          descripcion: string | null
          id_indicador: number
          id_programa: number
          nombre: string
        }
        Insert: {
          activo?: boolean
          codigo: string
          descripcion?: string | null
          id_indicador?: never
          id_programa: number
          nombre: string
        }
        Update: {
          activo?: boolean
          codigo?: string
          descripcion?: string | null
          id_indicador?: never
          id_programa?: number
          nombre?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicador_id_programa_fkey"
            columns: ["id_programa"]
            isOneToOne: false
            referencedRelation: "programa_academico"
            referencedColumns: ["id_programa"]
          },
        ]
      }
      matricula: {
        Row: {
          fecha_desercion: string | null
          fecha_inscripcion: string
          id_estudiante: string
          id_grupo: number
          id_matricula: number
        }
        Insert: {
          fecha_desercion?: string | null
          fecha_inscripcion?: string
          id_estudiante: string
          id_grupo: number
          id_matricula?: never
        }
        Update: {
          fecha_desercion?: string | null
          fecha_inscripcion?: string
          id_estudiante?: string
          id_grupo?: number
          id_matricula?: never
        }
        Relationships: [
          {
            foreignKeyName: "matricula_id_estudiante_fkey"
            columns: ["id_estudiante"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id_usuario"]
          },
          {
            foreignKeyName: "matricula_id_estudiante_fkey"
            columns: ["id_estudiante"]
            isOneToOne: false
            referencedRelation: "vista_personal"
            referencedColumns: ["id_usuario"]
          },
          {
            foreignKeyName: "matricula_id_grupo_fkey"
            columns: ["id_grupo"]
            isOneToOne: false
            referencedRelation: "grupo"
            referencedColumns: ["id_grupo"]
          },
        ]
      }
      nota: {
        Row: {
          calificacion_cualitativa: number
          fecha: string
          id_educador: string
          id_indicador: number
          id_matricula: number
          id_nota: number
          observaciones: string | null
        }
        Insert: {
          calificacion_cualitativa: number
          fecha?: string
          id_educador: string
          id_indicador: number
          id_matricula: number
          id_nota?: never
          observaciones?: string | null
        }
        Update: {
          calificacion_cualitativa?: number
          fecha?: string
          id_educador?: string
          id_indicador?: number
          id_matricula?: number
          id_nota?: never
          observaciones?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nota_id_educador_fkey"
            columns: ["id_educador"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id_usuario"]
          },
          {
            foreignKeyName: "nota_id_educador_fkey"
            columns: ["id_educador"]
            isOneToOne: false
            referencedRelation: "vista_personal"
            referencedColumns: ["id_usuario"]
          },
          {
            foreignKeyName: "nota_id_indicador_fkey"
            columns: ["id_indicador"]
            isOneToOne: false
            referencedRelation: "indicador"
            referencedColumns: ["id_indicador"]
          },
          {
            foreignKeyName: "nota_id_matricula_fkey"
            columns: ["id_matricula"]
            isOneToOne: false
            referencedRelation: "matricula"
            referencedColumns: ["id_matricula"]
          },
        ]
      }
      programa_academico: {
        Row: {
          descripcion: string
          edad_maxima: number | null
          edad_minima: number | null
          id_programa: number
          nombre: string
          requisitos_adicionales: string | null
        }
        Insert: {
          descripcion: string
          edad_maxima?: number | null
          edad_minima?: number | null
          id_programa?: never
          nombre: string
          requisitos_adicionales?: string | null
        }
        Update: {
          descripcion?: string
          edad_maxima?: number | null
          edad_minima?: number | null
          id_programa?: never
          nombre?: string
          requisitos_adicionales?: string | null
        }
        Relationships: []
      }
      registro_auditoria: {
        Row: {
          datos_nuevos: Json | null
          datos_previos: Json | null
          fecha_creacion: string
          id_auditoria: number
          id_autor: string | null
          id_registro: string
          operacion: string
          tabla_afectada: string
        }
        Insert: {
          datos_nuevos?: Json | null
          datos_previos?: Json | null
          fecha_creacion?: string
          id_auditoria?: never
          id_autor?: string | null
          id_registro: string
          operacion: string
          tabla_afectada: string
        }
        Update: {
          datos_nuevos?: Json | null
          datos_previos?: Json | null
          fecha_creacion?: string
          id_auditoria?: never
          id_autor?: string | null
          id_registro?: string
          operacion?: string
          tabla_afectada?: string
        }
        Relationships: []
      }
      usuario: {
        Row: {
          apellidos: string
          ciudad_origen: string | null
          fecha_aceptacion_datos: string
          fecha_nacimiento: string
          genero: Database["public"]["Enums"]["tipo_genero"]
          id_usuario: string
          nombre: string
          numero_documento: string
          pais_origen: string
          tipo_documento: Database["public"]["Enums"]["tipo_documento_identidad"]
        }
        Insert: {
          apellidos: string
          ciudad_origen?: string | null
          fecha_aceptacion_datos?: string
          fecha_nacimiento: string
          genero: Database["public"]["Enums"]["tipo_genero"]
          id_usuario: string
          nombre: string
          numero_documento: string
          pais_origen: string
          tipo_documento: Database["public"]["Enums"]["tipo_documento_identidad"]
        }
        Update: {
          apellidos?: string
          ciudad_origen?: string | null
          fecha_aceptacion_datos?: string
          fecha_nacimiento?: string
          genero?: Database["public"]["Enums"]["tipo_genero"]
          id_usuario?: string
          nombre?: string
          numero_documento?: string
          pais_origen?: string
          tipo_documento?: Database["public"]["Enums"]["tipo_documento_identidad"]
        }
        Relationships: []
      }
    }
    Views: {
      vista_personal: {
        Row: {
          activo: boolean | null
          apellidos: string | null
          created_at: string | null
          email: string | null
          id_usuario: string | null
          nombre: string | null
          numero_documento: string | null
          rol: string | null
          tipo_documento:
            | Database["public"]["Enums"]["tipo_documento_identidad"]
            | null
        }
        Relationships: []
      }
    }
    Functions: {
      completar_activacion_cuenta: { Args: never; Returns: undefined }
      current_user_role: { Args: never; Returns: string }
      is_educador: { Args: never; Returns: boolean }
      is_estudiante: { Args: never; Returns: boolean }
      is_staff: { Args: never; Returns: boolean }
      is_superadmin: { Args: never; Returns: boolean }
      normalizar_texto: { Args: { texto: string }; Returns: string }
    }
    Enums: {
      rol_usuario:
        | "SUPERADMINISTRADOR"
        | "ADMINISTRATIVO"
        | "EDUCADOR"
        | "ESTUDIANTE"
      tipo_documento_identidad:
        | "CC"
        | "TI"
        | "CE"
        | "PASAPORTE"
        | "PEP"
        | "PPT"
        | "RC"
        | "OTRO"
      tipo_genero: "MASCULINO" | "FEMENINO" | "OTRO"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      rol_usuario: [
        "SUPERADMINISTRADOR",
        "ADMINISTRATIVO",
        "EDUCADOR",
        "ESTUDIANTE",
      ],
      tipo_documento_identidad: [
        "CC",
        "TI",
        "CE",
        "PASAPORTE",
        "PEP",
        "PPT",
        "RC",
        "OTRO",
      ],
      tipo_genero: ["MASCULINO", "FEMENINO", "OTRO"],
    },
  },
} as const
