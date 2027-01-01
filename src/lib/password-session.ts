import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/prisma";

const SESSION_LENGTH = 30 * 24 * 60 * 60 * 1000;

export async function isSecure() {
  const siteUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL;
  if (siteUrl) return siteUrl.startsWith("https:");
  return ((await headers()).get("x-forwarded-proto") ?? "https").startsWith("https");
}

export async function startSession(userId: string) {
  const sessionToken = randomUUID();
  const expires = new Date(Date.now() + SESSION_LENGTH);
  const secure = await isSecure();

  await prisma.session.create({ data: { sessionToken, userId, expires } });
  (await cookies()).set(`${secure ? "__Secure-" : ""}authjs.session-token`, sessionToken, {
    expires,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure,
  });
}
