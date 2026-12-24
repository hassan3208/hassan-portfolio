import { cookies, headers } from "next/headers";
import { createSession, passwordMatches, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/auth";
import { adminPassword } from "@/lib/guard";

// Slows down guessing. Kept in memory per server instance, so a long password still matters.
const WINDOW = 15 * 60 * 1000;
const MAX_FAILURES = 8;
const failures = new Map<string, { count: number; until: number }>();

export async function POST(request: Request) {
  const password = adminPassword();
  if (!password) {
    return Response.json({ error: "ADMIN_PASSWORD is not set. Add it to your environment variables." }, { status: 503 });
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  if (failures.size > 5000) failures.clear();
  const record = failures.get(ip);
  const active = record && record.until > now ? record : undefined;
  if (active && active.count >= MAX_FAILURES) {
    return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const input = typeof body?.password === "string" ? body.password : "";
  if (!passwordMatches(input, password)) {
    failures.set(ip, { count: (active?.count ?? 0) + 1, until: now + WINDOW });
    return Response.json({ error: "Wrong password." }, { status: 401 });
  }

  failures.delete(ip);
  (await cookies()).set(SESSION_COOKIE, createSession(password), {
    httpOnly: true,
    sameSite: "strict",
    secure: Boolean(process.env.VERCEL),
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return Response.json({ ok: true });
}
