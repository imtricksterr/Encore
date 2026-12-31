import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { getSignInProviders } from "@/lib/sign-in";

const providers = { google: Google, github: GitHub };

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: getSignInProviders().map(({ id }) => providers[id]),
  session: { strategy: "database" },
  pages: { signIn: "/sign-in", error: "/sign-in" },
});
