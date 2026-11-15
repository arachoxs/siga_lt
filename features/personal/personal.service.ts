import type { AppSupabaseClient } from "@/lib/supabase/types";
import { DomainError } from "@/lib/errors";
import {
  RegisterPersonalInput,
  ListPersonalInput,
  PaginatedPersonalResult,
  PersonalColaborador,
} from "./personal.schemas";

export const personalService = {
  async registerPersonal(
    supabase: AppSupabaseClient,
    input: RegisterPersonalInput,
  ) {
    // 1. Validar que no exista un usuario con el mismo documento en la tabla public.usuario
    const { data: usuarioExistente } = await supabase
      .from("usuario")
      .select("numero_documento")
      .eq("numero_documento", input.numero_documento)
      .maybeSingle();

    if (usuarioExistente) {
      throw new DomainError(
        "El número de documento ya se encuentra registrado.",
        "DOCUMENT_ALREADY_EXISTS",
      );
    }

    // 2. Invitar al colaborador vía Supabase Auth Admin con redirección al callback de activación
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (!siteUrl) {
      throw new DomainError(
        "La variable de entorno NEXT_PUBLIC_SITE_URL no está configurada.",
        "CONFIG_ERROR"
      );
    }

    const { data: authData, error: errorAuth } =
      await supabase.auth.admin.inviteUserByEmail(input.email, {
        redirectTo: `${siteUrl}/auth/callback?next=/activar-cuenta`,
        data: {
          nombre: input.nombre,
          apellidos: input.apellidos,
        },
      });

    if (errorAuth || !authData?.user) {
      const mensaje = errorAuth?.message?.toLowerCase() ?? "";
      const esEmailDuplicado =
        mensaje.includes("already registered") ||
        mensaje.includes("already been registered") ||
        mensaje.includes("user already exists");

      if (esEmailDuplicado) {
        throw new DomainError(
          "El correo electrónico ya se encuentra registrado.",
          "EMAIL_ALREADY_EXISTS",
        );
      }

      // Si no es duplicado, es una falla técnica del servidor (SMTP, tokens, red)
      // Al lanzar un Error estándar (no DomainError), createAction lo oculta bajo:
      // "Ocurrió un error inesperado en el servidor. Por favor intente más tarde."
      throw new Error('Auth invite error', { cause: errorAuth });
    }

    // 3. Blindaje de seguridad: Asignar rol, estado activo y flag de primer ingreso en app_metadata
    try {
      const { error: errorAppMeta } = await supabase.auth.admin.updateUserById(
        authData.user.id,
        {
          app_metadata: {
            rol: input.rol,
            activo: true,
            primer_ingreso: true,
          },
        },
      );

      if (errorAppMeta) {
        throw new DomainError(
          "Error al asignar el rol del colaborador.",
          "ROLE_ASSIGNMENT_FAILED",
          { cause: errorAppMeta },
        );
      }

      // 4. Insertar el perfil del colaborador en public.usuario (relación 1:1 con auth.users)
      const { data: usuarioCreado, error: errorInsert } = await supabase
        .from("usuario")
        .insert({
          id_usuario: authData.user.id,
          tipo_documento: input.tipo_documento,
          numero_documento: input.numero_documento,
          nombre: input.nombre,
          apellidos: input.apellidos,
          fecha_nacimiento: input.fecha_nacimiento,
          genero: input.genero,
          pais_origen: input.pais_origen,
          ciudad_origen: input.ciudad_origen ?? null,
        })
        .select()
        .single();

      if (errorInsert || !usuarioCreado) {
        throw new DomainError(
          "Error al registrar el perfil del colaborador en la base de datos.",
          "PROFILE_CREATION_FAILED",
          { cause: errorInsert },
        );
      }

      return usuarioCreado;
    } catch (error) {
      await supabase.auth.admin.deleteUser(authData.user.id).catch(() => {});
      throw error;
    }
  },

  async desactivarPersonal(
    supabase: AppSupabaseClient,
    params: { idUsuario: string; idUsuarioSesion?: string }
  ) {
    if (params.idUsuario === params.idUsuarioSesion) {
      throw new DomainError(
        "No puedes desactivar tu propia cuenta de usuario.",
        "CANNOT_DEACTIVATE_SELF"
      );
    }

    const { error: errorAuth } = await supabase.auth.admin.updateUserById(
      params.idUsuario,
      {
        app_metadata: {
          activo: false,
        },
      }
    );

    if (errorAuth) {
      throw new DomainError(
        "Error al desactivar la cuenta del colaborador.",
        "DEACTIVATE_USER_FAILED"
      );
    }

    const { error: errorAudit } = await supabase
      .from("registro_auditoria")
      .insert({
        tabla_afectada: "usuario",
        operacion: "UPDATE",
        id_registro: params.idUsuario,
        datos_previos: { activo: true },
        datos_nuevos: { activo: false },
        id_autor: params.idUsuarioSesion ?? null,
      });

    if (errorAudit) {
      throw new DomainError(
        "Error al registrar la auditoría de desactivación.",
        "AUDIT_CREATION_FAILED"
      );
    }

    return { success: true };
  },

  async listPersonal(
    supabase: AppSupabaseClient,
    input: ListPersonalInput = { pagina: 1, limite: 10 }
  ): Promise<PaginatedPersonalResult> {
    const pagina = input.pagina ?? 1;
    const limite = input.limite ?? 10;
    const offset = (pagina - 1) * limite;

    const { data, error } = await (supabase.rpc as any)("obtener_personal", {
      p_limite: limite,
      p_offset: offset,
    });

    if (error) {
      throw new DomainError(
        "Error al consultar el personal interno.",
        "LIST_PERSONAL_FAILED",
        { cause: error },
      );
    }

    const resultado = (data as any)?.[0];
    const items = (resultado?.items ?? []) as unknown as PersonalColaborador[];
    const total = resultado?.total_count ?? 0;

    return {
      items,
      total,
      pagina,
      limite,
      totalPaginas: Math.ceil(total / limite),
    };
  },
};
