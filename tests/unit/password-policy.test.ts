import { describe, expect, it } from "vitest";
import { validatePassword } from "@/lib/password-policy";

describe("validatePassword", () => {
  it("accepts passwords at the supported length boundaries", () => {
    expect(validatePassword("Aa1!x")).toBeNull();
    expect(validatePassword(`Aa1!${"x".repeat(16)}`)).toBeNull();
  });

  it.each([
    ["too short", "Aa1!"],
    ["too long", `Aa1!${"x".repeat(17)}`],
    ["missing uppercase", "abc1!"],
    ["missing digit", "Abcde!"],
    ["missing special character", "Abc12"],
    ["space is not a special character", "Ab 1x"],
  ])("rejects a password that is %s", (_reason, password) => {
    expect(validatePassword(password)).not.toBeNull();
  });
});
