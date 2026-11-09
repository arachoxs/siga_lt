"use server";

import { createAdminAction } from "@/lib/safe-action";
import {
  registerPersonalSchema,
  desactivarPersonalSchema,
  listPersonalSchema,
} from "./personal.schemas";
import { personalService } from "./personal.service";

export const registerPersonalAction = createAdminAction({
  schema: registerPersonalSchema,
  errorMessage: "No tiene permisos para registrar personal interno.",
  handler: async ({ input, adminSupabase }) => {
    return await personalService.registerPersonal(adminSupabase, input);
  },
});

export const desactivarPersonalAction = createAdminAction({
  schema: desactivarPersonalSchema,
  errorMessage: "No tiene permisos para desactivar personal interno.",
  handler: async ({ input, user, supabase }) => {
    return await personalService.desactivarPersonal(supabase, {
      idUsuario: input.idUsuario,
      idUsuarioSesion: user.id,
    });
  },
});

export const listPersonalAction = createAdminAction({
  schema: listPersonalSchema,
  errorMessage: "No tiene permisos para consultar el personal interno.",
  handler: async ({ input, adminSupabase }) => {
    return await personalService.listPersonal(adminSupabase, input);
  },
});
