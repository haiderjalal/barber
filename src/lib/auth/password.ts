import "server-only";

import { scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Verifies a password against a stored hash in the form "scrypt:<saltHex>:<hashHex>".
 * Generate the value with `npm run hash-password`. The format avoids "$", which
 * env loaders expand as variable references.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const [algorithm, salt, hashHex] = storedHash.split(":");
  if (algorithm !== "scrypt" || !salt || !hashHex) {
    return false;
  }

  const expected = Buffer.from(hashHex, "hex");
  if (expected.length === 0) {
    return false;
  }

  const actual = scryptSync(password, salt, expected.length);
  return timingSafeEqual(expected, actual);
}
