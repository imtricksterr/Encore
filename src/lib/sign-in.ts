const PROVIDERS = [
  { id: "google", name: "Google", clientId: "AUTH_GOOGLE_ID", clientSecret: "AUTH_GOOGLE_SECRET" },
  { id: "github", name: "GitHub", clientId: "AUTH_GITHUB_ID", clientSecret: "AUTH_GITHUB_SECRET" },
] as const;

export function getSignInProviders() {
  return PROVIDERS.filter(
    ({ clientId, clientSecret }) => process.env[clientId] && process.env[clientSecret],
  );
}

export function getSafePath(value: unknown) {
  if (typeof value !== "string") return "/";
  try {
    const base = new URL("http://encore.invalid");
    const url = new URL(value, base);
    const path = url.pathname + url.search;
    return url.origin === base.origin && !path.startsWith("//") ? path : "/";
  } catch {
    return "/";
  }
}

export function getSignInHref(returnTo: string) {
  return `/sign-in?${new URLSearchParams({ from: returnTo })}`;
}

export function getRecoveryCodeHref(returnTo: string) {
  return `/recovery-code?${new URLSearchParams({ from: returnTo })}`;
}

export function getSignInError(code: unknown) {
  if (!code) return null;
  if (code === "OAuthAccountNotLinked") {
    return "An account with that email already exists. Sign in the way you did the first time.";
  }
  return "Sign-in didn't work. Please try again.";
}
