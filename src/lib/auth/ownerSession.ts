import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

export const OWNER_SESSION_COOKIE = "barber_owner_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;
const MIN_SECRET_LENGTH = 32;

const sessionPayloadSchema = z.object({
  role: z.literal("owner"),
  expiresAt: z.number(),
});

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`SESSION_SECRET must be set to at least ${MIN_SECRET_LENGTH} characters.`);
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

/** Token format: base64url(payload) + "." + base64url(HMAC-SHA256(payload)). */
export function createOwnerSessionToken(now: number = Date.now()): string {
  const payload = Buffer.from(
    JSON.stringify({ role: "owner", expiresAt: now + SESSION_TTL_SECONDS * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyOwnerSessionToken(token: string, now: number = Date.now()): boolean {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return false;
  }

  const expected = Buffer.from(sign(payload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return false;
  }

  try {
    const parsed = sessionPayloadSchema.safeParse(JSON.parse(Buffer.from(payload, "base64url").toString("utf8")));
    return parsed.success && parsed.data.expiresAt > now;
  } catch {
    return false;
  }
}

export async function startOwnerSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(OWNER_SESSION_COOKIE, createOwnerSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function endOwnerSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(OWNER_SESSION_COOKIE);
}

export async function isOwnerSignedIn(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(OWNER_SESSION_COOKIE)?.value;
  return token ? verifyOwnerSessionToken(token) : false;
}

/** Guards owner pages and actions. Redirects to sign-in when the session is missing or expired. */
export async function requireOwner(): Promise<void> {
  if (!(await isOwnerSignedIn())) {
    redirect("/admin/login");
  }
}
