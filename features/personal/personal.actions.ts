"use server";

import { createAction } from "@/lib/safe-action";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  registerPersonalSchema,
  desactivarPersonalSchema,
  listPersonalSchema,
} from "./personal.schemas";
import { personalService } from "./personal.service";
import { accessService } from "@/features/access/access.service";

export const registerPersonalAction = createAction({
  schema: registerPersonalSchema,
  handler: async ({ input }) => {
    const serverSupabase = await createClient();
    const {
      data: { user },
    } = await serverSupabase.auth.getUser();

    accessService.verificarRol(
      user?.app_metadata?.rol,
      ["SUPERADMINISTRADOR"],
      "No tiene permisos para registrar personal interno."
    );

    const adminSupabase = createAdminClient();
    return await personalService.registerPersonal(adminSupabase, input);
  },
});

export const desactivarPersonalAction = createAction({
  schema: desactivarPersonalSchema,
  handler: async ({ input }) => {
    const serverSupabase = await createClient();
    const {
      data: { user },
    } = await serverSupabase.auth.getUser();

    return await personalService.desactivarPersonal(serverSupabase, {
      idUsuario: input.idUsuario,
      idUsuarioSesion: user?.id,
    });
  },
});

export const listPersonalAction = createAction({
  schema: listPersonalSchema,
  handler: async ({ input }) => {
    const serverSupabase = await createClient();
    const {
      data: { user },
    } = await serverSupabase.auth.getUser();

    accessService.verificarRol(
      user?.app_metadata?.rol,
      ["SUPERADMINISTRADOR"],
      "No tiene permisos para consultar el personal interno."
    );

    const adminSupabase = createAdminClient();
    return await personalService.listPersonal(adminSupabase, input);
  },
});
