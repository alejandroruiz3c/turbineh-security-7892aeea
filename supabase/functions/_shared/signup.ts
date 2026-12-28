// The free report starts only after the card is saved (nothing is charged for it).
// The sign-up service is the authority: the browser only hands over the private link (c, t) of its own sign-up.
const DEFAULT_API = "https://rea.yesai.pro/api/funnel";

export interface Signup {
  email: string;
  name: string;
  company: string;
  phone: string;
}
export type SignupCheck = { ok: true; signup: Signup } | { ok: false; reason: "card" | "down" };

export async function signupWithCard(
  c: unknown,
  t: unknown,
  get: typeof fetch = fetch,
  api: string = DEFAULT_API,
): Promise<SignupCheck> {
  if (typeof c !== "string" || typeof t !== "string" || !c || !t || c.length > 40 || t.length > 200)
    return { ok: false, reason: "card" };
  try {
    const r = await get(`${api}/alta-state?${new URLSearchParams({ c, t })}`, {
      signal: AbortSignal.timeout(15_000),
    });
    if (r.status >= 500) return { ok: false, reason: "down" };
    const s = r.ok ? await r.json() : null;
    if (s?.service !== "security" || s.card !== true || typeof s.email !== "string")
      return { ok: false, reason: "card" };
    return {
      ok: true,
      signup: {
        email: s.email,
        name: String(s.nombre ?? ""),
        company: String(s.empresa ?? ""),
        phone: String(s.telefono ?? ""),
      },
    };
  } catch {
    return { ok: false, reason: "down" };
  }
}
