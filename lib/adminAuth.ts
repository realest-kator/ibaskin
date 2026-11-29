import { SignJWT, jwtVerify } from "jose";
import { timingSafeEqual } from "crypto";
import { NextRequest } from "next/server";

// Security: JWT secret MUST be set in environment variables.
// Never fall back to a hardcoded string in production.
const JWT_SECRET_STRING = process.env.JWT_SECRET;
if (!JWT_SECRET_STRING && process.env.NODE_ENV === "production") {
  throw new Error("[SECURITY] JWT_SECRET environment variable is not set. Refusing to start.");
}
const SECRET_KEY = new TextEncoder().encode(
  JWT_SECRET_STRING || "ibaskin-local-dev-only-not-for-production"
);

export const ADMIN_COOKIE_NAME = "cfg_admin_token";

export interface AdminSession {
  email: string;
  role: "admin" | "editor";
  name?: string;
  isSuperAdmin?: boolean;
}

export interface AdminValidationResult {
  valid: boolean;
  email: string;
  role: "admin" | "editor";
  name?: string;
  isSuperAdmin: boolean;
}

export async function signAdminToken(
  email: string,
  role: "admin" | "editor" = "admin",
  rememberMe = false
): Promise<string> {
  const expiration = rememberMe ? "30d" : "8h";
  return await new SignJWT({ email, role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiration)
    .sign(SECRET_KEY);
}

export async function verifyAdminToken(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    if (
      payload &&
      (payload.role === "admin" || payload.role === "editor") &&
      typeof payload.email === "string"
    ) {
      return {
        email: payload.email,
        role: payload.role as "admin" | "editor",
        name: typeof payload.name === "string" ? payload.name : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function verifyAdminRequest(req: NextRequest): Promise<AdminSession | null> {
  const token =
    req.cookies.get(ADMIN_COOKIE_NAME)?.value ||
    req.cookies.get("token")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return null;
  return await verifyAdminToken(token);
}

/** Constant-time string comparison to prevent timing attacks */
function safeCompare(a: string, b: string): boolean {
  try {
    const aBuf = Buffer.from(a, "utf8");
    const bBuf = Buffer.from(b, "utf8");
    if (aBuf.length !== bBuf.length) return false;
    return timingSafeEqual(aBuf, bBuf);
  } catch {
    return false;
  }
}

export async function validateAdminCredentials(
  email: string,
  password: string
): Promise<AdminValidationResult> {
  const cleanEmail = email.trim().toLowerCase();
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if (
    configuredEmail &&
    configuredPassword &&
    safeCompare(cleanEmail, configuredEmail) &&
    safeCompare(password, configuredPassword)
  ) {
    return {
      valid: true,
      email: configuredEmail,
      role: "admin",
      name: "iBaskin Administrator",
      isSuperAdmin: true,
    };
  }

  return {
    valid: false,
    email: cleanEmail,
    role: "editor",
    isSuperAdmin: false,
  };
}
