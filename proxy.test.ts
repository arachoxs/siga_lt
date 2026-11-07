import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import { type SupabaseClient, type User } from "@supabase/supabase-js";
import { proxy } from "./proxy";
import { updateSession } from "@/lib/supabase/middleware";
import { accessService } from "@/features/access/access.service";
import { personalService } from "@/features/personal/personal.service";

vi.mock("@/lib/supabase/middleware", () => ({
  updateSession: vi.fn(),
}));

vi.mock("@/features/access/access.service", () => ({
  accessService: {
    evaluateRequest: vi.fn(),
  },
}));

vi.mock("@/features/personal/personal.service", () => ({
  personalService: {
    obtenerEstadoUsuario: vi.fn().mockResolvedValue(true),
  },
}));

const defaultSupabase = {} as unknown as SupabaseClient;

describe("proxy (root orchestrator)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("extrae usuario y rol de updateSession y permite acceso retornando la respuesta de sesión", async () => {
    const fakeResponse = NextResponse.next();
    fakeResponse.cookies.set("test-cookie", "test-value");

    vi.mocked(updateSession).mockResolvedValue({
      user: {
        id: "user-123",
        app_metadata: { rol: "SUPERADMINISTRADOR" },
      } as unknown as User,
      response: fakeResponse,
      supabase: defaultSupabase,
    });

    vi.mocked(accessService.evaluateRequest).mockReturnValue({
      action: "allow",
    });

    const request = new NextRequest(new URL("http://localhost:3000/"));
    const result = await proxy(request);

    expect(accessService.evaluateRequest).toHaveBeenCalledWith({
      pathname: "/",
      isAuthenticated: true,
      role: "SUPERADMINISTRADOR",
    });
    expect(result.status).toBe(200);
    expect(result.headers.get("x-middleware-rewrite")).toBeNull();
    expect(result.cookies.get("test-cookie")?.value).toBe("test-value");
  });

  it("aplica redirect preservando cookies cuando accessService retorna redirect", async () => {
    const fakeResponse = NextResponse.next();
    fakeResponse.cookies.set("session-token", "abc-123");

    vi.mocked(updateSession).mockResolvedValue({
      user: null,
      response: fakeResponse,
      supabase: defaultSupabase,
    });

    vi.mocked(accessService.evaluateRequest).mockReturnValue({
      action: "redirect",
      destination: "/login",
    });

    const request = new NextRequest(
      new URL("http://localhost:3000/panel?filtro=activos"),
    );
    const result = await proxy(request);

    expect(accessService.evaluateRequest).toHaveBeenCalledWith({
      pathname: "/panel",
      isAuthenticated: false,
      role: null,
    });
    expect(result.status).toBe(307);
    expect(result.headers.get("location")).toBe("http://localhost:3000/login");
    expect(result.cookies.get("session-token")?.value).toBe("abc-123");
  });

  it("aplica rewrite preservando cookies cuando accessService retorna rewrite", async () => {
    const fakeResponse = NextResponse.next();
    fakeResponse.cookies.set("session-token", "admin-token");

    vi.mocked(updateSession).mockResolvedValue({
      user: {
        id: "admin-1",
        app_metadata: { rol: "SUPERADMINISTRADOR" },
      } as unknown as User,
      response: fakeResponse,
      supabase: defaultSupabase,
    });

    vi.mocked(accessService.evaluateRequest).mockReturnValue({
      action: "rewrite",
      destination: "/panel-admin",
    });

    const request = new NextRequest(new URL("http://localhost:3000/panel"));
    const result = await proxy(request);

    expect(result.headers.get("x-middleware-rewrite")).toBe(
      "http://localhost:3000/panel-admin",
    );
    expect(result.cookies.get("session-token")?.value).toBe("admin-token");
  });

  it("invalida la sesión activa y revoca el acceso si el usuario en sesión figura inactivo en base de datos", async () => {
    const fakeResponse = NextResponse.next();
    fakeResponse.cookies.set("session-token", "admin-inactivo");
    const mockSignOut = vi.fn().mockResolvedValue({ error: null });
    const fakeSupabase = {
      auth: {
        signOut: mockSignOut,
      },
    } as unknown as SupabaseClient;

    vi.mocked(updateSession).mockResolvedValue({
      user: {
        id: "admin-inactivo-id",
        app_metadata: { rol: "ADMINISTRATIVO" },
      } as unknown as User,
      response: fakeResponse,
      supabase: fakeSupabase,
    });

    vi.mocked(personalService.obtenerEstadoUsuario).mockResolvedValue(false);

    vi.mocked(accessService.evaluateRequest).mockReturnValue({
      action: "redirect",
      destination: "/login",
    });

    const request = new NextRequest(new URL("http://localhost:3000/panel"));
    const result = await proxy(request);

    expect(personalService.obtenerEstadoUsuario).toHaveBeenCalledWith(
      fakeSupabase,
      "admin-inactivo-id",
    );
    expect(mockSignOut).toHaveBeenCalled();
    expect(accessService.evaluateRequest).toHaveBeenCalledWith({
      pathname: "/panel",
      isAuthenticated: false,
      role: null,
    });
    expect(result.status).toBe(307);
    expect(result.headers.get("location")).toBe("http://localhost:3000/login");
  });
});
