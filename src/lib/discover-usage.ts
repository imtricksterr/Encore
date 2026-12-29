import { DAILY_DISCOVER_LIMIT } from "@/lib/discover-rules";
import { prisma } from "@/lib/prisma";

function today() {
  return new Date(new Date().toISOString().slice(0, 10));
}

export async function getRemainingRequests(userId: string) {
  const usage = await prisma.discoverUsage.findUnique({
    where: { userId_day: { userId, day: today() } },
    select: { requests: true },
  });
  return Math.max(DAILY_DISCOVER_LIMIT - (usage?.requests ?? 0), 0);
}

export async function reserveRequest(userId: string) {
  const day = today();
  await prisma.discoverUsage.createMany({ data: [{ userId, day }], skipDuplicates: true });
  const { count } = await prisma.discoverUsage.updateMany({
    where: { userId, day, requests: { lt: DAILY_DISCOVER_LIMIT } },
    data: { requests: { increment: 1 } },
  });
  return count === 1 ? day : null;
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
