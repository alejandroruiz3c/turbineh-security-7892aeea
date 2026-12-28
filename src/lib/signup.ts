// Sign-up at 10 €/h. The service that saves it and opens Stripe lives in rea.yesai.pro; this website only shows it.
const API: string = import.meta.env.VITE_SIGNUP_API || "https://rea.yesai.pro/api/funnel";
const LEAD_KEY = "yesai_lead";

export interface SignupInput {
  nombre: string;
  empresa: string;
  email: string;
  telefono: string;
  nif: string;
  acepto: boolean;
  lang: "es" | "en";
  hp: string;
}
export interface SignupResult {
  ok: boolean;
  url?: string | null;
  already?: boolean;
  error?: string;
  fields?: Record<string, string>;
}
export interface SignupState {
  empresa: string;
  card: boolean;
  cancelled: boolean;
  first_charge: string | null;
  pay: string;
}

async function call<T>(path: string, body?: unknown): Promise<{ status: number; data: T | null }> {
  const r = await fetch(`${API}/${path}`, {
    ...(body
      ? {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        }
      : {}),
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  return { status: r.status, data: (await r.json().catch(() => null)) as T | null };
}

export async function startSignup(input: SignupInput): Promise<SignupResult> {
  const { data } = await call<SignupResult>("alta-security", input);
  return data ?? { ok: false };
}

export async function readSignup(
  c: string,
  t: string,
  sessionId: string | null,
): Promise<SignupState | null> {
  const q = new URLSearchParams({ c, t, ...(sessionId ? { session_id: sessionId } : {}) });
  const { status, data } = await call<SignupState>(`alta-state?${q}`);
  if (status >= 500) throw new Error("signup state");
  return status === 200 ? data : null;
}

export async function cancelSignup(c: string, t: string): Promise<SignupState | null> {
  const { status, data } = await call<SignupState>("alta-state", { c, t, action: "cancel" });
  return status === 200 ? data : null;
}

// What the person already typed for the free report, so they do not type it twice. Only in this tab, never in the address.
export interface SavedLead {
  name: string;
  company: string;
  email: string;
  phone: string;
}
export function saveLead(lead: SavedLead): void {
  try {
    sessionStorage.setItem(LEAD_KEY, JSON.stringify(lead));
  } catch {
    /* private mode */
  }
}
export function savedLead(): Partial<SavedLead> {
  try {
    return JSON.parse(sessionStorage.getItem(LEAD_KEY) || "{}") as Partial<SavedLead>;
  } catch {
    return {};
  }
}
