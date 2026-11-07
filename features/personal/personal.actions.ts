"use server";

import { createAction } from "@/lib/safe-action";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { registerPersonalSchema } from "./personal.schemas";
import { personalService } from "./personal.service";

export const registerPersonalAction = createAction({
  schema: registerPersonalSchema,
  handler: async ({ input }) => {
    const serverSupabase = await createClient();
    const {
      data: { user },
    } = await serverSupabase.auth.getUser();

    personalService.isSuperadmin(user?.app_metadata?.rol);

    const adminSupabase = createAdminClient();
    return await personalService.registerPersonal(adminSupabase, input);
  },
});
