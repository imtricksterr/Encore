import { DAILY_DISCOVER_LIMIT, SITE_DAILY_DISCOVER_LIMIT } from "@/lib/discover-rules";
import { prisma } from "@/lib/prisma";

const SITE_LIMIT_LOCK = 720501;

type Reservation = { day: Date } | { blockedBy: "user" | "site" };

function today() {
  return new Date(new Date().toISOString().slice(0, 10));
}

export async function getRemainingRequests(userId: string) {
  const day = today();
  const [usage, site] = await Promise.all([
    prisma.discoverUsage.findUnique({
      where: { userId_day: { userId, day } },
      select: { requests: true },
    }),
    prisma.discoverUsage.aggregate({ where: { day }, _sum: { requests: true } }),
  ]);
  const userLeft = DAILY_DISCOVER_LIMIT - (usage?.requests ?? 0);
  const siteLeft = SITE_DAILY_DISCOVER_LIMIT - (site._sum.requests ?? 0);
  return Math.max(Math.min(userLeft, siteLeft), 0);
}

export async function reserveRequest(userId: string): Promise<Reservation> {
  const day = today();
  return prisma.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(${SITE_LIMIT_LOCK}::bigint)`;

      const usage = await tx.discoverUsage.findUnique({
        where: { userId_day: { userId, day } },
        select: { requests: true },
      });
      if ((usage?.requests ?? 0) >= DAILY_DISCOVER_LIMIT) return { blockedBy: "user" };

      const site = await tx.discoverUsage.aggregate({
        where: { day },
        _sum: { requests: true },
      });
      if ((site._sum.requests ?? 0) >= SITE_DAILY_DISCOVER_LIMIT) return { blockedBy: "site" };

      await tx.discoverUsage.upsert({
        where: { userId_day: { userId, day } },
        create: { userId, day, requests: 1 },
        update: { requests: { increment: 1 } },
      });
      return { day };
    },
    { maxWait: 10_000, timeout: 10_000 },
  );
}

export async function refundRequest(userId: string, day: Date) {
  await prisma.discoverUsage.updateMany({
    where: { userId, day, requests: { gt: 0 } },
    data: { requests: { decrement: 1 } },
  });
}

export async function recordTokens(
  userId: string,
  day: Date,
  tokens: { input: number; output: number },
) {
  await prisma.discoverUsage.updateMany({
    where: { userId, day },
    data: {
      inputTokens: { increment: tokens.input },
      outputTokens: { increment: tokens.output },
    },
  });
}
