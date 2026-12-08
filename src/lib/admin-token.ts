const encoder = new TextEncoder();

export const ADMIN_COOKIE = "la_admin";
export const SESSION_SECONDS = 60 * 60 * 24 * 14;

export type SessionToken = { id: string; exp: number; v: number };

async function hmac(secret: string, message: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function same(left: string, right: string) {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return mismatch === 0;
}

export async function signSession(secret: string, token: SessionToken) {
  const body = Buffer.from(JSON.stringify({ id: token.id, exp: token.exp, v: token.v })).toString("base64url");
  const signature = await hmac(secret, `la-admin:${body}`);
  return `${body}.${signature}`;
}

export async function verifySessionToken(token: string | undefined, secret: string | undefined): Promise<SessionToken | null> {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, signature] = parts;
  if (!body || !signature || !same(signature, await hmac(secret, `la-admin:${body}`))) return null;
  let payload: Partial<SessionToken>;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<SessionToken>;
  } catch {
    return null;
  }
  if (!payload || typeof payload.id !== "string" || !payload.id || !Number.isInteger(payload.exp) || !Number.isInteger(payload.v)) return null;
  if ((payload.exp as number) * 1000 < Date.now()) return null;
  return { id: payload.id, exp: payload.exp as number, v: payload.v as number };
}
