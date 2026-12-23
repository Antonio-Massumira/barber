import { cookies } from "next/headers";
import {
  adminCookie,
  createAdminSession,
  isAdminAuthenticated,
  isAdminConfigured,
  isSameOrigin,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export async function GET() {
  return Response.json({ authenticated: await isAdminAuthenticated() });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Pedido não autorizado." }, { status: 403 });
  }
  if (!isAdminConfigured()) {
    return Response.json({ error: "A autenticação admin ainda não está configurada." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const password =
    body && typeof body === "object" && "password" in body && typeof body.password === "string"
      ? body.password
      : "";
  if (password.length > 256 || !verifyAdminPassword(password)) {
    return Response.json({ error: "Palavra-passe incorrecta." }, { status: 401 });
  }

  const session = createAdminSession();
  if (!session) {
    return Response.json({ error: "A sessão admin não está configurada." }, { status: 503 });
  }

  (await cookies()).set(adminCookie.name, session.token, {
    ...adminCookie.options,
    maxAge: session.maxAge,
  });
  return Response.json({ authenticated: true });
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Pedido não autorizado." }, { status: 403 });
  }

  (await cookies()).delete(adminCookie.name);
  return Response.json({ authenticated: false });
}
