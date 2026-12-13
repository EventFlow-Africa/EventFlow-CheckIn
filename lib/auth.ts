/**
 * Auth stubs — the frontend is built first, so these resolve after a short delay.
 * Replace the bodies with real calls (your API route / NextAuth / Supabase etc.).
 */
export type AuthResult = { ok: true } | { ok: false; error: string };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  // TODO: call your backend with { email, password }, then redirect to the organizer dashboard on success.
  void email;
  void password;
  await wait(1100);
  return { ok: true };
}

export async function signUpWithEmail(name: string, email: string, password: string): Promise<AuthResult> {
  // TODO: create the organizer account with { name, email, password }, then continue to onboarding.
  void name;
  void email;
  void password;
  await wait(1200);
  return { ok: true };
}

export async function requestPasswordReset(email: string): Promise<AuthResult> {
  // TODO: ask your backend to email a reset link. Always resolve ok for unknown emails so the form never reveals which addresses have accounts.
  void email;
  await wait(1100);
  return { ok: true };
}

export async function signInWithGoogle(): Promise<AuthResult> {
  // TODO: start the Google OAuth flow.
  await wait(900);
  return { ok: true };
}

export const MIN_PASSWORD_LENGTH = 8;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;