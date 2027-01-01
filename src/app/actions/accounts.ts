"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import {
  getAccountError,
  normalizeUsername,
  PASSWORD_MAX,
  USERNAME_MAX,
  type AccountState,
} from "@/lib/account-rules";
import { allowSignIn, allowSignUp, clearSignInAttempts } from "@/lib/auth-attempts";
import { hashPassword, verifyPassword } from "@/lib/password";
import { startSession } from "@/lib/password-session";
import { prisma } from "@/lib/prisma";
import { createRecoveryCode, hashRecoveryCode, showRecoveryCode } from "@/lib/recovery-code";
import { getRecoveryCodeHref, getSafePath } from "@/lib/sign-in";

function readForm(formData: FormData) {
  const username = formData.get("username");
  const password = formData.get("password");
  return {
    username: typeof username === "string" ? username.trim().slice(0, 100) : "",
    password: typeof password === "string" ? password : "",
    returnTo: getSafePath(formData.get("from")),
  };
}

export async function signInWithPassword(
  _state: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const { username, password, returnTo } = readForm(formData);
  const wrong = { error: "Wrong username or password.", username };
  if (!username || !password) return { error: "Enter your username and password.", username };
  if (username.length > USERNAME_MAX || password.length > PASSWORD_MAX) return wrong;

  const normalized = normalizeUsername(username);
  if (!(await allowSignIn(normalized))) {
    return { error: "Too many attempts. Try again in 15 minutes.", username };
  }

  const user = await prisma.user.findUnique({
    where: { username: normalized },
    select: { id: true, password: { select: { hash: true } } },
  });
  const isCorrect = await verifyPassword(password, user?.password?.hash);
  if (!user || !isCorrect) return wrong;

  await clearSignInAttempts(normalized);
  await startSession(user.id);
  redirect(returnTo);
}

export async function signUp(_state: AccountState, formData: FormData): Promise<AccountState> {
  const { username, password, returnTo } = readForm(formData);
  const error = getAccountError(username, password);
  if (error) return { error, username };
  if (!(await allowSignUp())) {
    return { error: "Too many new accounts from here. Try again in an hour.", username };
  }

  const normalized = normalizeUsername(username);
  const hash = await hashPassword(password);
  const userId = randomUUID();
  const code = createRecoveryCode();
  try {
    await prisma.user.create({
      data: {
        id: userId,
        username: normalized,
        name: username,
        password: { create: { hash, recoveryHash: hashRecoveryCode(userId, code) } },
      },
    });
  } catch (cause) {
    if (cause instanceof Prisma.PrismaClientKnownRequestError && cause.code === "P2002") {
      return { error: "That username is taken.", username };
    }
    throw cause;
  }

  await startSession(userId);
  await showRecoveryCode(code);
  redirect(getRecoveryCodeHref(returnTo));
}
