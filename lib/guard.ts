import { cookies } from "next/headers";
import { SESSION_COOKIE, sessionIsValid } from "./auth.ts";

export const adminPassword = () => process.env.ADMIN_PASSWORD ?? "";

export async function isAdmin() {
  return sessionIsValid((await cookies()).get(SESSION_COOKIE)?.value, adminPassword());
}
