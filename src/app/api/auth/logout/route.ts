import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth";
import { getRequestSession } from "@/lib/api-auth";
import { appendAuditLog } from "@/lib/erp-db";

export async function POST() {
  const session = await getRequestSession();
  if (session) {
    await appendAuditLog({
      actor: session.name,
      role: session.role,
      action: "تسجيل الخروج",
      module: "المصادقة والأمان",
      details: `خروج المستخدم (${session.email})`,
    });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
