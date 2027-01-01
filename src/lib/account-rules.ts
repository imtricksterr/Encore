export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const RECOVERY_CODE_MAX = 40;

export type AccountState = { error?: string; username?: string };

export function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

export function getAccountError(username: string, password: string) {
  if (!new RegExp(`^[a-z0-9_]{${USERNAME_MIN},${USERNAME_MAX}}$`).test(normalizeUsername(username))) {
    return `Usernames need ${USERNAME_MIN} to ${USERNAME_MAX} letters, numbers, or underscores.`;
  }
  if (password.length < PASSWORD_MIN) {
    return `Passwords need at least ${PASSWORD_MIN} characters.`;
  }
  if (password.length > PASSWORD_MAX) {
    return `Passwords can have up to ${PASSWORD_MAX} characters.`;
  }
  if (password.toLowerCase().includes(normalizeUsername(username))) {
    return "Your password can't contain your username.";
  }
  return null;
}
