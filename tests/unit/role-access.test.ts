import { describe, expect, it } from "vitest";
import { canAccessRolePath, roleHomePath, roleSafeNextPath } from "@/lib/role-access";

describe("role access helpers", () => {
  it("routes each role to its home page", () => {
    expect(roleHomePath("student")).toBe("/");
    expect(roleHomePath("teacher")).toBe("/teacher");
    expect(roleHomePath("admin")).toBe("/admin");
  });

  it("prevents student redirects into staff areas or external URLs", () => {
    expect(roleSafeNextPath("student", "/lich-su")).toBe("/lich-su");
    expect(roleSafeNextPath("student", "/admin/users")).toBe("/");
    expect(roleSafeNextPath("student", "/teacher/courses")).toBe("/");
    expect(roleSafeNextPath("student", "//example.com")).toBe("/");
    expect(roleSafeNextPath("student", "/\\example.com")).toBe("/");
    expect(roleSafeNextPath("student", "/path\nother")).toBe("/");
  });

  it("keeps staff destinations role-specific", () => {
    expect(roleSafeNextPath("teacher", "/admin")).toBe("/teacher");
    expect(canAccessRolePath("student", "/admin")).toBe(false);
    expect(canAccessRolePath("teacher", "/teacher/courses")).toBe(true);
    expect(canAccessRolePath("teacher", "/admin/users")).toBe(false);
    expect(canAccessRolePath("admin", "/teacher/courses")).toBe(true);
    expect(canAccessRolePath("admin", "/admin/users")).toBe(true);
  });
});
