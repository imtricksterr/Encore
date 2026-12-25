import { connection } from "next/server";
import { auth } from "@/auth";

export async function getCurrentUser() {
  await connection();
  return (await auth())?.user ?? null;
}
