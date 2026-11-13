import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import { type SupabaseClient, type User } from "@supabase/supabase-js";
import { proxy } from "./proxy";
import { updateSession } from "@/lib/supabase/middleware";
import { accessService } from "@/features/access/access.service";
import { AccessDecision } from "@/features/access/access.schemas";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

vi.mock("@/lib/supabase/middleware", () => ({
  updateSession: vi.fn(),
}));

vi.mock("@/features/access/access.service", () => ({
  accessService: {
    evaluateRequest: vi.fn(),
    esUsuarioActivo: vi.fn(),
  },
}));

interface MockSessionConfig {
  user?: Partial<User> | null;
  role?: string | null;
  cookies?: Record<string, string>;
  estaActivo?: boolean;
}

function mockEntorno(config: MockSessionConfig = {}) {
  const fakeResponse = NextResponse.next();
  if (config.cookies) {
    Object.entries(config.cookies).forEach(([key, value]) => {
      fakeResponse.cookies.set(key, value);
    });
  }

  const mockSignOut = vi.fn().mockResolvedValue({ error: null });
  const mockSupabase = {
    auth: { signOut: mockSignOut },
  } as unknown as SupabaseClient;

  const user =
    config.user === null
      ? null
      : ({
          id: config.user?.id ?? "user-1",
          app_metadata: {
            rol: config.role ?? "SUPERADMINISTRADOR",
            activo: config.estaActivo ?? true,
            ...config.user?.app_metadata,
          },
          ...config.user,
        } as unknown as User);

  vi.mocked(updateSession).mockResolvedValue({
    user,
    response: fakeResponse,
    supabase: mockSupabase,
  });

  vi.mocked(accessService.esUsuarioActivo).mockReturnValue(
    config.estaActivo ?? true,
  );

  return {
    mockSupabase,
    mockSignOut,
    fakeResponse,
  };
}

function mockDecision(decision: AccessDecision) {
  vi.mocked(accessService.evaluateRequest).mockReturnValue(decision);
}

describe("proxy (root orchestrator)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("extrae usuario y rol de updateSession y permite acceso retornando la respuesta de sesión", async () => {
    mockEntorno({
      user: { id: "user-123" },
      role: "SUPERADMINISTRADOR",
      cookies: { "test-cookie": "test-value" },
    });
    mockDecision({ action: "allow" });

    const request = new NextRequest(new URL("/", baseUrl));
    const result = await proxy(request);

    expect(accessService.evaluateRequest).toHaveBeenCalledWith({
      pathname: "/",
      isAuthenticated: true,
      role: "SUPERADMINISTRADOR",
      primerIngreso: false,
    });
    expect(result.status).toBe(200);
    expect(result.headers.get("x-middleware-rewrite")).toBeNull();
    expect(result.cookies.get("test-cookie")?.value).toBe("test-value");
  });

  it("aplica redirect preservando cookies cuando accessService retorna redirect", async () => {
    mockEntorno({
      user: null,
      cookies: { "session-token": "abc-123" },
    });
    mockDecision({ action: "redirect", destination: "/login" });

    const request = new NextRequest(
      new URL("/panel?filtro=activos", baseUrl),
    );
    const result = await proxy(request);

    expect(accessService.evaluateRequest).toHaveBeenCalledWith({
      pathname: "/panel",
      isAuthenticated: false,
      role: null,
      primerIngreso: false,
    });
    expect(result.status).toBe(307);
    expect(result.headers.get("location")).toBe(`${baseUrl}/login`);
    expect(result.cookies.get("session-token")?.value).toBe("abc-123");
  });

  it("aplica rewrite preservando cookies cuando accessService retorna rewrite", async () => {
    mockEntorno({
      user: { id: "admin-1" },
      role: "SUPERADMINISTRADOR",
      cookies: { "session-token": "admin-token" },
    });
    mockDecision({ action: "rewrite", destination: "/panel-admin" });

    const request = new NextRequest(new URL("/panel", baseUrl));
    const result = await proxy(request);

    expect(result.headers.get("x-middleware-rewrite")).toBe(
      `${baseUrl}/panel-admin`,
    );
    expect(result.cookies.get("session-token")?.value).toBe("admin-token");
  });

  it("invalida la sesión activa y revoca el acceso si el usuario en sesión tiene app_metadata.activo en false", async () => {
    const { mockSignOut } = mockEntorno({
      user: {
        id: "admin-inactivo-id",
        app_metadata: { rol: "ADMINISTRATIVO", activo: false },
      },
      role: "ADMINISTRATIVO",
      cookies: { "session-token": "admin-inactivo" },
      estaActivo: false,
    });
    mockDecision({ action: "redirect", destination: "/login" });

    const request = new NextRequest(new URL("/panel", baseUrl));
    const result = await proxy(request);

    expect(accessService.esUsuarioActivo).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "admin-inactivo-id",
        app_metadata: expect.objectContaining({ activo: false }),
      }),
    );
    expect(mockSignOut).toHaveBeenCalled();
    expect(accessService.evaluateRequest).toHaveBeenCalledWith({
      pathname: "/panel",
      isAuthenticated: false,
      role: null,
      primerIngreso: false,
    });
    expect(result.status).toBe(307);
    expect(result.headers.get("location")).toBe(`${baseUrl}/login`);
  });

  it("propaga primerIngreso: true a evaluateRequest cuando app_metadata.primer_ingreso es true", async () => {
    mockEntorno({
      user: {
        id: "usuario-invitado",
        app_metadata: { rol: "EDUCADOR", activo: true, primer_ingreso: true },
      },
      role: "EDUCADOR",
    });
    mockDecision({ action: "redirect", destination: "/activar-cuenta" });

    const request = new NextRequest(new URL("/panel", baseUrl));
    const result = await proxy(request);

    expect(accessService.evaluateRequest).toHaveBeenCalledWith({
      pathname: "/panel",
      isAuthenticated: true,
      role: "EDUCADOR",
      primerIngreso: true,
    });
    expect(result.status).toBe(307);
    expect(result.headers.get("location")).toBe(`${baseUrl}/activar-cuenta`);
  });
});
