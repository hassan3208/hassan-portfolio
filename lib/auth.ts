import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "portfolio_admin";
export const SESSION_SECONDS = 60 * 60 * 12;

const digest = (value: string) => createHash("sha256").update(value).digest();
// The key comes from the password, so changing the password signs everyone out.
const sign = (payload: string, password: string) =>
  createHmac("sha256", digest(`session:${password}`)).update(payload).digest("hex");

export function passwordMatches(input: string, password: string) {
  return password !== "" && timingSafeEqual(digest(input), digest(password));
}

export function createSession(password: string, now = Date.now()) {
  const expires = String(now + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, password)}`;
}

export function sessionIsValid(token: string | undefined, password: string, now = Date.now()) {
  if (!token || !password) return false;
  const [expires = "", signature = ""] = token.split(".");
  if (!/^\d+$/.test(expires) || Number(expires) < now) return false;
  return timingSafeEqual(digest(signature), digest(sign(expires, password)));
}
