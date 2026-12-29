import { supabase } from "@/integrations/supabase/client";

// Sign-up: card first (0 € today), then the free report, then 10 €/h. The service that saves it and opens Stripe lives in rea.yesai.pro; this website only shows it.
const API: string = import.meta.env.VITE_SIGNUP_API || "https://rea.yesai.pro/api/funnel";

export interface SignupInput {
  nombre: string;
  empresa: string;
  email: string;
  telefono: string;
  nif: string;
  /** A system on their domain, or their own account in another program: one of the two. */
  dominio?: string;
  programa?: string;
  acepto: boolean;
  lang: "es" | "en";
  hp: string;
  demo?: string;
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
  dominio?: string;
  programa?: string;
  card: boolean;
  demo?: boolean;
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

// The free report, once the card is saved. The server checks the card again.
export type StartError =
  | "card_required"
  | "report_limit_reached"
  | "daily_budget_reached"
  | "error";
export async function startFreeReport(input: {
  c: string;
  t: string;
  domain: string;
  lang: "es" | "en";
}): Promise<{ id: string } | { error: StartError }> {
  const { data, error } = await supabase.functions.invoke("start-free-diagnosis", { body: input });
  const id = (data as { scanRequestId?: string } | null)?.scanRequestId;
  if (id) return { id };
  const status = (error as { context?: { status?: number } } | null)?.context?.status;
  if (status === 402) return { error: "card_required" };
  if (status === 409) return { error: "report_limit_reached" };
  if (status === 503) return { error: "daily_budget_reached" };
  return { error: "error" };
}
