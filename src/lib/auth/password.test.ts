import { randomBytes, scryptSync } from "node:crypto";

import { describe, expect, it, vi } from "vitest";

// The module is server-only at runtime. The test runs outside Next, so stub the guard.
vi.mock("server-only", () => ({}));

const { verifyPassword } = await import("./password");

/** Mirrors scripts/hash-password.mjs so the format is tested end to end. */
function createStoredHash(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

describe("verifyPassword", () => {
  const storedHash = createStoredHash("correct-horse-battery");

  it("accepts the correct password", () => {
    expect(verifyPassword("correct-horse-battery", storedHash)).toBe(true);
  });

  it("rejects a wrong password", () => {
    expect(verifyPassword("wrong-password", storedHash)).toBe(false);
  });

  it("rejects malformed or unsupported hashes", () => {
    expect(verifyPassword("anything", "")).toBe(false);
    expect(verifyPassword("anything", "md5:abc:def")).toBe(false);
    expect(verifyPassword("anything", "scrypt:abc:")).toBe(false);
  });
});
