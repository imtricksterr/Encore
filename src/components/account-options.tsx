import Link from "next/link";
import { redirect } from "next/navigation";
import { signInWith } from "@/app/actions/auth";
import { AccountForm } from "@/components/account-form";
import { SignInSubmit } from "@/components/sign-in-submit";
import { getCurrentUser } from "@/lib/session";
import { getSafePath, getSignInError, getSignInProviders } from "@/lib/sign-in";

type Props = {
  mode: "sign-in" | "sign-up";
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function AccountOptions({ mode, searchParams }: Props) {
  const { from, error } = await searchParams;
  const returnTo = getSafePath(from);
  if (await getCurrentUser()) redirect(returnTo);

  const providers = getSignInProviders();
  const message = getSignInError(error);
  const isNew = mode === "sign-up";
  const otherPage = `${isNew ? "/sign-in" : "/sign-up"}?${new URLSearchParams({ from: returnTo })}`;

  return (
    <div className="flex flex-col gap-6">
      {message && (
        <p role="alert" className="rounded-lg border border-line bg-surface p-3 text-sm">
          {message}
        </p>
      )}
      <AccountForm mode={mode} returnTo={returnTo} />
      {providers.length > 0 && (
        <>
          <div className="flex items-center gap-3 text-sm text-muted">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>
          <div className="flex flex-col gap-3">
            {providers.map(({ id, name }) => (
              <form key={id} action={signInWith.bind(null, id, returnTo)}>
                <SignInSubmit>Continue with {name}</SignInSubmit>
              </form>
            ))}
            <p className="text-center text-xs text-muted">
              This shares your name and profile picture, which other people on Encore can see.
            </p>
          </div>
        </>
      )}
      <p className="text-center text-sm text-muted">
        {isNew ? "Already have an account?" : "New to Encore?"}{" "}
        <Link href={otherPage} className="text-foreground underline">
          {isNew ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
