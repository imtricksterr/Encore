import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

const MINUTE = 60 * 1000;

async function getAddress() {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || "unknown";
}

function toKey(...parts: string[]) {
  return createHmac("sha256", process.env.AUTH_SECRET ?? "")
    .update(JSON.stringify(parts))
    .digest("hex");
}

async function takeAttempt(key: string, limit: number, minutes: number) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + minutes * MINUTE);
  const [{ count }] = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "AuthAttempt" ("key", "count", "expiresAt")
    VALUES (${key}, 1, ${expiresAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "AuthAttempt"."expiresAt" <= ${now} THEN 1 ELSE "AuthAttempt"."count" + 1 END,
      "expiresAt" = CASE WHEN "AuthAttempt"."expiresAt" <= ${now} THEN ${expiresAt} ELSE "AuthAttempt"."expiresAt" END
    RETURNING "count"
  `;
  return count <= limit;
}

export async function allowSignIn(username: string) {
  const address = await getAddress();
  const [forAddress, forUsername] = await Promise.all([
    takeAttempt(toKey("sign-in", address), 50, 15),
    takeAttempt(toKey("sign-in", address, username), 10, 15),
  ]);
  return forAddress && forUsername;
}

export async function clearSignInAttempts(username: string) {
  await prisma.authAttempt.deleteMany({
    where: {
      OR: [
        { key: toKey("sign-in", await getAddress(), username) },
        { expiresAt: { lt: new Date() } },
      ],
    },
  });
}

export async function allowReset(username: string) {
  const address = await getAddress();
  const [forAddress, forUsername] = await Promise.all([
    takeAttempt(toKey("reset", address), 30, 15),
    takeAttempt(toKey("reset", address, username), 10, 15),
  ]);
  return forAddress && forUsername;
}

export async function allowSignUp() {
  return takeAttempt(toKey("sign-up", await getAddress()), 10, 60);
}
