import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  SessionUser,
  UserRole,
  verifySessionToken,
} from "@/lib/auth";

export async function getRequestSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireRole(
  allowedRoles: UserRole[]
): Promise<SessionUser | null> {
  const session = await getRequestSession();
  if (!session || !allowedRoles.includes(session.role)) {
    return null;
  }
  return session;
}
