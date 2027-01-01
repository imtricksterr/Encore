import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { isSecure } from "@/lib/password-session";

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const CODE_LENGTH = 16;
const COOKIE = "encore.recovery-code";
const COOKIE_PATH = "/recovery-code";

export function createRecoveryCode() {
  const characters = [...randomBytes(CODE_LENGTH)].map((byte) => ALPHABET[byte % ALPHABET.length]);
  return characters.join("").match(/.{4}/g)!.join("-");
}

export function hashRecoveryCode(userId: string, code: string) {
  const normalized = code
    .toUpperCase()
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1")
    .replace(/[^0-9A-Z]/g, "");
  return createHash("sha256").update(`${userId}:${normalized}`).digest("hex");
}

export async function showRecoveryCode(code: string) {
  (await cookies()).set(COOKIE, code, {
    httpOnly: true,
    sameSite: "lax",
    secure: await isSecure(),
    path: COOKIE_PATH,
    maxAge: 10 * 60,
  });
}

export async function readShownRecoveryCode() {
  return (await cookies()).get(COOKIE)?.value;
}

export async function hideRecoveryCode() {
  (await cookies()).delete({ name: COOKIE, path: COOKIE_PATH });
}
