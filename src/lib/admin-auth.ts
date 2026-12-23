import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

const COOKIE_NAME = "charles_admin_session";
const SESSION_SECONDS = 60 * 60 * 12;

function getSecret(name: "ADMIN_PASSWORD" | "ADMIN_SESSION_SECRET") {
  const value = process.env[name];
  if (!value || value.length < (name === "ADMIN_PASSWORD" ? 12 : 32)) {
    return null;
  }
  return value;
}

export function isAdminConfigured() {
  return getSecret("ADMIN_PASSWORD") !== null && getSecret("ADMIN_SESSION_SECRET") !== null;
}

function sign(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function verifyAdminPassword(password: string) {
  const expected = getSecret("ADMIN_PASSWORD");
  if (!expected) return false;

  const submittedHash = createHash("sha256").update(password).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(submittedHash, expectedHash);
}

export function createAdminSession() {
  const secret = getSecret("ADMIN_SESSION_SECRET");
  if (!secret) return null;

  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = `${expiresAt}.${randomBytes(16).toString("base64url")}`;
  const token = `${payload}.${sign(payload, secret)}`;
  return { token, maxAge: SESSION_SECONDS };
}

export async function isAdminAuthenticated() {
  const secret = getSecret("ADMIN_SESSION_SECRET");
  if (!secret) return false;

  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresAt, nonce, signature] = parts;
  if (!/^\d+$/.test(expiresAt) || !/^[\w-]{20,30}$/.test(nonce)) return false;
  await connection();
  if (Number(expiresAt) <= Math.floor(Date.now() / 1000)) return false;

  const payload = `${expiresAt}.${nonce}`;
  const expectedSignature = Buffer.from(sign(payload, secret));
  const actualSignature = Buffer.from(signature);
  return (
    expectedSignature.length === actualSignature.length &&
    timingSafeEqual(expectedSignature, actualSignature)
  );
}

export const adminCookie = {
  name: COOKIE_NAME,
  options: {
    httpOnly: true,
    maxAge: SESSION_SECONDS,
    path: "/",
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
  },
};

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}
