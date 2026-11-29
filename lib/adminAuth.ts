import { SignJWT, jwtVerify } from "jose";
import { NextRequest } from "next/server";

const JWT_SECRET_STRING =
  process.env.JWT_SECRET || "ibaskin-media-auth-jwt-secret-key-2026";
const SECRET_KEY = new TextEncoder().encode(JWT_SECRET_STRING);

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

export async function verifyAdminToken(
  token: string
): Promise<AdminSession | null> {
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

export async function verifyAdminRequest(
  req: NextRequest
): Promise<AdminSession | null> {
  const token =
    req.cookies.get(ADMIN_COOKIE_NAME)?.value ||
    req.cookies.get("token")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) return null;
  return await verifyAdminToken(token);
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
    cleanEmail === configuredEmail &&
    password === configuredPassword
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
