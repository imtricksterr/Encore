import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getRecoveryCodeHref } from "@/lib/sign-in";

export async function RecoveryCodeLink({ userId }: { userId: string }) {
  if ((await getCurrentUser())?.id !== userId) return null;
  const password = await prisma.password.findUnique({
    where: { userId },
    select: { userId: true },
  });
  if (!password) return null;

  return (
    <Link href={getRecoveryCodeHref(`/users/${userId}`)} className="text-sm text-muted underline">
      Get a new recovery code
    </Link>
  );
}
