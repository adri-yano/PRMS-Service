/**
 * Unit tests for features/auth/services/auth-service.ts
 *
 * AuthService now uses real Keycloak authentication (keycloakLogin).
 * These tests verify:
 * - getSession() returns null when localStorage has no session
 * - isAuthenticated() returns false with no session
 * - getDevCredentials() exposes exactly 3 PRMS roles
 * - No old dev-mode / fake roles exist
 */

import { AuthService } from "@/features/auth/services/auth-service";
import { ROLES } from "@/features/auth/types/roles";

// Mock localStorage for Node/Jest environment
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(global, "localStorage", { value: localStorageMock });

beforeEach(() => {
  localStorageMock.clear();
});

describe("AuthService — session management", () => {
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService();
  });

  it("getSession() returns null when no session exists", () => {
    expect(service.getSession()).toBeNull();
  });

  it("isAuthenticated() returns false when no session exists", () => {
    expect(service.isAuthenticated()).toBe(false);
  });

  it("getSession() returns null when prms_dev_session is malformed", () => {
    localStorageMock.setItem("prms_dev_session", "not-valid-json");
    expect(service.getSession()).toBeNull();
  });

  it("getSession() returns null when role is not a valid PRMS role", () => {
    localStorageMock.setItem(
      "prms_dev_session",
      JSON.stringify({ user: { id: "1", username: "u", firstName: "A", lastName: "B", email: "a@b.com" }, role: "INVALID_ROLE" })
    );
    expect(service.getSession()).toBeNull();
  });
});

describe("AuthService — dev credentials listing", () => {
  const service = new AuthService();

  it("getDevCredentials() returns exactly 3 entries", () => {
    expect(service.getDevCredentials()).toHaveLength(3);
  });

  it("getDevCredentials() contains only valid PRMS roles", () => {
    const validRoles = Object.values(ROLES);
    service.getDevCredentials().forEach((cred) => {
      expect(validRoles).toContain(cred.role);
    });
  });

  it("getDevCredentials() does not contain legacy roles", () => {
    const roles = service.getDevCredentials().map((c) => c.role);
    expect(roles).not.toContain("ADMIN");
    expect(roles).not.toContain("MANAGER");
    expect(roles).not.toContain("OFFICER");
  });

  it("getDevCredentials() has one entry per PRMS role", () => {
    const roles = service.getDevCredentials().map((c) => c.role);
    expect(roles).toContain(ROLES.PROCUREMENT_ADMIN);
    expect(roles).toContain(ROLES.REQUESTER);
    expect(roles).toContain(ROLES.SUPPLIER);
  });
});
