"use server";

import { signIn, signOut } from "@/auth";
import { getSafePath, getSignInProviders } from "@/lib/sign-in";

export async function signInWith(providerId: string, returnTo: string) {
  const provider = getSignInProviders().find(({ id }) => id === providerId);
  if (!provider) throw new Error("Unknown sign-in provider");
  await signIn(provider.id, { redirectTo: getSafePath(returnTo) });
}

export async function signOutUser() {
  await signOut({ redirectTo: "/" });
}
