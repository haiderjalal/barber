import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

import { logger } from "@/lib/logger";

import { verifyPassword } from "./password";

/** Compares two strings in constant time by hashing both to equal length first. */
function emailsMatch(candidate: string, expected: string): boolean {
  const candidateDigest = createHash("sha256").update(candidate.trim().toLowerCase()).digest();
  const expectedDigest = createHash("sha256").update(expected.trim().toLowerCase()).digest();
  return timingSafeEqual(candidateDigest, expectedDigest);
}

/**
 * Checks owner credentials from environment variables. Both checks always run,
 * so the response time does not reveal which field was wrong.
 */
export function authenticateOwner(email: string, password: string): boolean {
  const expectedEmail = process.env.OWNER_EMAIL;
  const expectedHash = process.env.OWNER_PASSWORD_HASH;

  if (!expectedEmail || !expectedHash) {
    logger.error("Owner credentials are not configured", new Error("OWNER_EMAIL or OWNER_PASSWORD_HASH missing"));
    return false;
  }

  const emailMatches = emailsMatch(email, expectedEmail);
  const passwordMatches = verifyPassword(password, expectedHash);
  return emailMatches && passwordMatches;
}
