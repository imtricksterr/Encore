"use server";

import { redirect } from "next/navigation";
import {
  getAccountError,
  normalizeUsername,
  PASSWORD_MAX,
  RECOVERY_CODE_MAX,
  USERNAME_MAX,
  type AccountState,
} from "@/lib/account-rules";
import { allowReset, allowSignIn } from "@/lib/auth-attempts";
import { hashPassword, verifyPassword } from "@/lib/password";
import { startSession } from "@/lib/password-session";
import { prisma } from "@/lib/prisma";
import {
  createRecoveryCode,
  hashRecoveryCode,
  hideRecoveryCode,
  showRecoveryCode,
} from "@/lib/recovery-code";
import { getCurrentUser } from "@/lib/session";
import { getRecoveryCodeHref, getSafePath } from "@/lib/sign-in";

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function resetPassword(
  _state: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const username = readText(formData, "username").trim().slice(0, 100);
  const code = readText(formData, "code");
  const password = readText(formData, "password");
  const returnTo = getSafePath(formData.get("from"));
  const wrong = { error: "Wrong username or recovery code.", username };

  if (username.length > USERNAME_MAX || code.length > RECOVERY_CODE_MAX) return wrong;
  const error = getAccountError(username, password);
  if (error) return { error, username };

  const normalized = normalizeUsername(username);
  if (!(await allowReset(normalized))) {
    return { error: "Too many attempts. Try again in 15 minutes.", username };
  }

  const user = await prisma.user.findUnique({
    where: { username: normalized },
    select: { id: true },
  });
  const hash = await hashPassword(password);
  if (!user) return wrong;

  const newCode = createRecoveryCode();
  const isReset = await prisma.$transaction(async (tx) => {
    const { count } = await tx.password.updateMany({
      where: { userId: user.id, recoveryHash: hashRecoveryCode(user.id, code) },
      data: { hash, recoveryHash: hashRecoveryCode(user.id, newCode) },
    });
    if (count === 1) await tx.session.deleteMany({ where: { userId: user.id } });
    return count === 1;
  });
  if (!isReset) return wrong;

  await startSession(user.id);
  await showRecoveryCode(newCode);
  redirect(getRecoveryCodeHref(returnTo));
}

export async function replaceRecoveryCode(
  _state: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const viewer = await getCurrentUser();
  if (!viewer?.id) return { error: "Sign in to get a recovery code." };

  const password = readText(formData, "password");
  if (!password || password.length > PASSWORD_MAX) return { error: "Wrong password." };
  if (!(await allowSignIn(`recovery:${viewer.id}`))) {
    return { error: "Too many attempts. Try again in 15 minutes." };
  }

  const stored = await prisma.password.findUnique({
    where: { userId: viewer.id },
    select: { hash: true },
  });
  if (!(await verifyPassword(password, stored?.hash))) return { error: "Wrong password." };

  const code = createRecoveryCode();
  await prisma.password.update({
    where: { userId: viewer.id },
    data: { recoveryHash: hashRecoveryCode(viewer.id, code) },
  });
  await showRecoveryCode(code);
  redirect(getRecoveryCodeHref(getSafePath(formData.get("from"))));
}

export async function finishRecoveryCode(returnTo: string) {
  await hideRecoveryCode();
  redirect(getSafePath(returnTo));
}
