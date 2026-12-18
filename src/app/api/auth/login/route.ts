import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_ACCOUNTS,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { appendAuditLog } from "@/lib/erp-db";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    const account = AUTH_ACCOUNTS.find(
      (a) => a.email === email && a.password === password
    );

    if (!account) {
      return NextResponse.json(
        { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
    });

    await appendAuditLog({
      actor: account.name,
      role: account.role,
      action: "تسجيل الدخول",
      module: "المصادقة والأمان",
      details: `دخول ناجح إلى النظام (${account.email})`,
    });

    const response = NextResponse.json({
      user: {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
      },
      redirectTo: account.redirectTo,
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "تعذر معالجة طلب تسجيل الدخول." },
      { status: 400 }
    );
  }
}
