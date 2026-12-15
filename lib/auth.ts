import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type ActionCodeSettings,
} from "firebase/auth";
import { getFirebaseAuth } from "./firebase";

export const MIN_PASSWORD_LENGTH = 8;

export type AuthResult =
  | { ok: true; verified: boolean }
  | { ok: false; error: string; code?: string; cancelled?: boolean };

const NOT_CONFIGURED = "Sign-in isn't set up yet. Add your Firebase keys to .env.local (see .env.example).";

const MESSAGES: Record<string, string> = {
  "auth/email-already-in-use": "An account with this email already exists. Try signing in instead.",
  "auth/invalid-email": "That doesn't look like a valid email address.",
  "auth/weak-password": `Choose a stronger password (at least ${MIN_PASSWORD_LENGTH} characters).`,
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "Incorrect email or password.",
  "auth/user-disabled": "This account has been disabled. Contact support.",
  "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
  "auth/network-request-failed": "Network problem. Check your connection and try again.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/account-exists-with-different-credential": "This email is already registered with a different sign-in method.",
  "auth/operation-not-allowed": "This sign-in method isn't enabled yet.",
};

export function authErrorMessage(err: unknown): string {
  if (err instanceof FirebaseError) return MESSAGES[err.code] ?? "Something went wrong. Please try again.";
  return "Something went wrong. Please try again.";
}

const fail = (err: unknown): AuthResult => ({ ok: false, error: authErrorMessage(err), code: err instanceof FirebaseError ? err.code : undefined });

/** Where the verification / reset email sends people after they finish on Firebase's page. */
function actionSettings(path: string): ActionCodeSettings {
  return { url: `${window.location.origin}${path}` };
}

export async function signUpWithEmail(name: string, email: string, password: string): Promise<AuthResult> {
  const auth = getFirebaseAuth();
  if (!auth) return { ok: false, error: NOT_CONFIGURED };
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName: name });
    // If this fails the account still exists; the verify page offers a resend.
    await sendEmailVerification(user, actionSettings("/verify-email")).catch(() => undefined);
    return { ok: true, verified: false };
  } catch (err) {
    return fail(err);
  }
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  const auth = getFirebaseAuth();
  if (!auth) return { ok: false, error: NOT_CONFIGURED };
  try {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    return { ok: true, verified: user.emailVerified };
  } catch (err) {
    return fail(err);
  }
}

export async function signInWithGoogle(): Promise<AuthResult> {
  const auth = getFirebaseAuth();
  if (!auth) return { ok: false, error: NOT_CONFIGURED };
  try {
    const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
    return { ok: true, verified: user.emailVerified };
  } catch (err) {
    if (err instanceof FirebaseError && (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request")) {
      return { ok: false, error: "", cancelled: true };
    }
    return fail(err);
  }
}

export async function requestPasswordReset(email: string): Promise<AuthResult> {
  const auth = getFirebaseAuth();
  if (!auth) return { ok: false, error: NOT_CONFIGURED };
  try {
    await sendPasswordResetEmail(auth, email, actionSettings("/sign-in"));
    return { ok: true, verified: false };
  } catch (err) {
    // Never reveal whether an address has an account.
    if (err instanceof FirebaseError && err.code === "auth/user-not-found") return { ok: true, verified: false };
    return fail(err);
  }
}

export async function resendVerificationEmail(): Promise<AuthResult> {
  const user = getFirebaseAuth()?.currentUser;
  if (!user) return { ok: false, error: "Your session expired. Please sign in again." };
  try {
    await sendEmailVerification(user, actionSettings("/verify-email"));
    return { ok: true, verified: false };
  } catch (err) {
    return fail(err);
  }
}

/** Re-reads the account from Firebase. Returns true once the email link has been clicked. */
export async function refreshVerification(): Promise<boolean> {
  const user = getFirebaseAuth()?.currentUser;
  if (!user) return false;
  try {
    await user.reload();
    if (user.emailVerified) await user.getIdToken(true); // refresh the token so `email_verified` is current for security rules
    return user.emailVerified;
  } catch {
    return false;
  }
}

/** For a wrong address: removes the unverified account so the person can register again with the right email. */
export async function discardUnverifiedAccount(): Promise<void> {
  const auth = getFirebaseAuth();
  const user = auth?.currentUser;
  if (!auth || !user) return;
  try {
    if (!user.emailVerified) await deleteUser(user);
    else await signOut(auth);
  } catch {
    await signOut(auth).catch(() => undefined);
  }
}

let signingOut = false;
/** True briefly after an explicit sign-out, so route guards don't treat it as "session expired". */
export const isSigningOut = () => signingOut;

export async function signOutUser(): Promise<void> {
  const auth = getFirebaseAuth();
  signingOut = true;
  try {
    if (auth) await signOut(auth).catch(() => undefined);
  } finally {
    setTimeout(() => (signingOut = false), 3000);
  }
}

/** Saves the account's name and photo (photo URL is a Cloudinary link; empty string removes it). */
export async function updateAccountProfile(profile: { name: string; photoUrl: string }): Promise<void> {
  const user = getFirebaseAuth()?.currentUser;
  if (!user) throw new Error("Please sign in again.");
  await updateProfile(user, { displayName: profile.name, photoURL: profile.photoUrl || null });
}