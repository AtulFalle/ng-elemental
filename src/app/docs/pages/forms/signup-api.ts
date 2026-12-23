export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  plan: string;
  updates: boolean;
}

export type SignupResult =
  { ok: true } | { ok: false; field: 'email'; message: string };

/** The address the stand-in server rejects, so the example can show a server error. */
export const TAKEN_EMAIL = 'taken@example.com';

/**
 * Stands in for your backend: waits a moment like a real request, and rejects one address
 * as already registered. Replace it with an `HttpClient` call in your app.
 */
export async function registerAccount(
  request: SignupRequest,
): Promise<SignupResult> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (request.email.trim().toLowerCase() === TAKEN_EMAIL) {
    return {
      ok: false,
      field: 'email',
      message: `${TAKEN_EMAIL} already has an account. Sign in instead.`,
    };
  }
  return { ok: true };
}
