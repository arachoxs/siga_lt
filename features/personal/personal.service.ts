import { SupabaseClient } from "@supabase/supabase-js";
import { DomainError } from "@/lib/errors";
import { RegisterPersonalInput } from "./personal.schemas";

export const personalService = {
  isSuperadmin(rol?: string) {
    if (rol !== "SUPERADMINISTRADOR") {
      throw new DomainError(
        "No tiene permisos para registrar personal interno.",
        "FORBIDDEN",
      );
    }
  },

  async registerPersonal(
    supabase: SupabaseClient,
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

    // 2. Invitar al colaborador vía Supabase Auth Admin
    const { data: authData, error: errorAuth } =
      await supabase.auth.admin.inviteUserByEmail(input.email, {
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
      throw new Error(
        `Auth invite error: ${errorAuth?.message || "Unknown error"}`,
      );
    }

    // 3. Blindaje de seguridad: Asignar el rol inmutable en app_metadata
    try {
      const { error: errorAppMeta } = await supabase.auth.admin.updateUserById(
        authData.user.id,
        {
          app_metadata: {
            rol: input.rol,
          },
        },
      );

      if (errorAppMeta) {
        throw new DomainError(
          "Error al asignar el rol del colaborador.",
          "ROLE_ASSIGNMENT_FAILED",
        );
      }

      // 4. Insertar el perfil del colaborador en public.usuario (relación 1:1 con auth.users)
      const { error: errorInsert } = await supabase.from("usuario").insert({
        id_usuario: authData.user.id,
        nombre_de_usuario: input.email.split("@")[0],
        tipo_documento: input.tipo_documento,
        numero_documento: input.numero_documento,
        nombre: input.nombre,
        apellidos: input.apellidos,
        fecha_nacimiento: input.fecha_nacimiento,
        genero: input.genero,
        pais_origen: input.pais_origen,
        ciudad_origen: input.ciudad_origen ?? null,
      });

      if (errorInsert) {
        throw new DomainError(
          "Error al registrar el perfil del colaborador en la base de datos.",
          "PROFILE_CREATION_FAILED",
        );
      }
    } catch (error) {
      await supabase.auth.admin.deleteUser(authData.user.id).catch(() => {});
      throw error;
    }

    return { success: true };
  },

  async obtenerEstadoUsuario(
    supabase: SupabaseClient,
    idUsuario: string,
  ): Promise<boolean> {
    const { data, error } = await supabase
      .from("usuario")
      .select("activo")
      .eq("id_usuario", idUsuario)
      .single();

    if (error || !data) {
      return false;
    }

    return Boolean(data.activo);
  },

  async desactivarPersonal(
    supabase: SupabaseClient,
    params: { idUsuario: string; idUsuarioSesion?: string }
  ) {
    if (params.idUsuario === params.idUsuarioSesion) {
      throw new DomainError(
        "No puedes desactivar tu propia cuenta de usuario.",
        "CANNOT_DEACTIVATE_SELF"
      );
    }

    const { error } = await supabase
      .from("usuario")
      .update({ activo: false })
      .eq("id_usuario", params.idUsuario);

    if (error) {
      throw new DomainError(
        "Error al desactivar la cuenta del colaborador.",
        "DEACTIVATE_USER_FAILED"
      );
    }

    return { success: true };
  },
};
