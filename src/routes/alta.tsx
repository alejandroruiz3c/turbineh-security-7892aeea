import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { ExitLogo } from "@/components/ExitLogo";
import {
  cancelSignup,
  readSignup,
  savedLead,
  startSignup,
  type SignupInput,
  type SignupState,
} from "@/lib/signup";

// Without parameters: the 10 €/h offer and its form. With ?c=&t= (back from Stripe or from an email): the state of that sign-up.
export const Route = createFileRoute("/alta")({
  head: () => ({
    meta: [
      { title: "10 €/h — yesAI Security" },
      { name: "robots", content: "noindex" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: AltaPage,
});

const PANEL_URL = "https://prod.yesai.pro/seguridad";
const button =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cta px-6 py-3.5 text-sm font-semibold text-cta-foreground transition hover:bg-blue-hover disabled:cursor-not-allowed disabled:opacity-70";

function AltaPage() {
  const [link, setLink] = useState<{ c: string; t: string; s: string | null } | null>(null);
  const [ready, setReady] = useState(false);
  // Read from the address itself: the router would turn an all-digits code into a number
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const c = q.get("c");
    const t = q.get("t");
    if (c && t) setLink({ c, t, s: q.get("session_id") });
    setReady(true);
  }, []);
  return (
    <div className="min-h-screen bg-soft text-foreground">
      <div className="mx-auto max-w-4xl px-4 py-10 md:px-6">
        <div className="mb-8 flex justify-center">
          <ExitLogo />
        </div>
        {!ready ? null : link ? <Status {...link} /> : <Offer />}
      </div>
    </div>
  );
}

type FieldKey = "nombre" | "empresa" | "email" | "telefono" | "nif";
const FIELDS: { k: FieldKey; type: string; auto: string }[] = [
  { k: "nombre", type: "text", auto: "name" },
  { k: "empresa", type: "text", auto: "organization" },
  { k: "nif", type: "text", auto: "off" },
  { k: "email", type: "email", auto: "email" },
  { k: "telefono", type: "tel", auto: "tel" },
];

function Offer() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith("en") ? "en" : "es";
  const [form, setForm] = useState<SignupInput>(() => {
    const l = savedLead();
    return {
      nombre: l.name ?? "",
      empresa: l.company ?? "",
      email: l.email ?? "",
      telefono: l.phone ?? "",
      nif: "",
      acepto: false,
      lang,
      hp: "",
    };
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const bullets = t("alta.bullets", { returnObjects: true }) as string[];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setErrors({});
    setMessage(null);
    try {
      const r = await startSignup({ ...form, lang });
      if (r.ok && r.url) {
        window.location.assign(r.url);
        return; // keeps the button busy until Stripe opens
      }
      if (r.ok) setSaved(true);
      else {
        setErrors(r.fields ?? {});
        setMessage(r.error ?? t("alta.error"));
      }
    } catch {
      setMessage(t("alta.error"));
    }
    setLoading(false);
  };

  if (saved) return <Notice title={t("alta.savedTitle")} body={t("alta.savedBody")} />;
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="p-6 md:p-10">
          <h1 className="display text-4xl md:text-5xl">{t("alta.title")}</h1>
          <p className="mt-4 text-base text-muted-foreground">{t("alta.body")}</p>
          <ul className="mt-6 space-y-3">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
        <form
          onSubmit={submit}
          noValidate
          className="space-y-4 border-t border-border bg-soft p-6 md:border-l md:border-t-0 md:p-10"
        >
          <p className="flex items-baseline gap-2">
            <span className="display text-5xl text-brand">10 €</span>
            <span className="text-sm text-muted-foreground">{t("alta.unit")}</span>
          </p>
          {FIELDS.map(({ k, type, auto }) => (
            <div key={k}>
              <label htmlFor={`alta-${k}`} className="block text-sm font-medium">
                {t(`alta.fields.${k}`)}
              </label>
              <input
                id={`alta-${k}`}
                type={type}
                autoComplete={auto}
                required
                maxLength={k === "nif" ? 40 : 120}
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                aria-invalid={Boolean(errors[k])}
                aria-describedby={errors[k] ? `alta-${k}-error` : undefined}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
              {errors[k] && (
                <p id={`alta-${k}-error`} className="mt-1 text-sm text-destructive">
                  {errors[k]}
                </p>
              )}
            </div>
          ))}
          <input
            type="text"
            name="hp"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={form.hp}
            onChange={(e) => setForm({ ...form, hp: e.target.value })}
            className="hidden"
          />
          <label className="flex items-start gap-3 text-sm leading-relaxed">
            <input
              type="checkbox"
              checked={form.acepto}
              onChange={(e) => setForm({ ...form, acepto: e.target.checked })}
              aria-invalid={Boolean(errors.acepto)}
              className="mt-1 h-4 w-4 shrink-0 accent-[color:var(--brand)]"
            />
            <span>{t("alta.terms")}</span>
          </label>
          {errors.acepto && <p className="text-sm text-destructive">{errors.acepto}</p>}
          <button type="submit" disabled={loading} aria-busy={loading} className={button}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> {t("alta.loading")}
              </>
            ) : (
              <>
                {t("alta.submit")} <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
          {message && (
            <p role="alert" className="text-sm text-destructive">
              {message}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            {t("alta.stripe")}{" "}
            <a
              href={`https://rea.yesai.pro/${lang === "en" ? "privacy" : "privacidad"}.html`}
              target="_blank"
              rel="noopener"
              className="underline"
            >
              {t("legal.privacy")}
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}

function Notice({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-6 text-center md:p-10">
      <h1 className="display text-3xl md:text-4xl">{title}</h1>
      <p className="mt-4 text-muted-foreground">{body}</p>
      {children && <div className="mt-8 space-y-4">{children}</div>}
    </div>
  );
}

function Status({ c, t: token, s }: { c: string; t: string; s: string | null }) {
  const { t, i18n } = useTranslation();
  const [state, setState] = useState<SignupState | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    readSignup(c, token, s)
      .then((r) => {
        if (!live) return;
        setState(r);
        setPhase(r ? "ready" : "missing");
      })
      .catch(() => live && setPhase("error"));
    return () => {
      live = false;
    };
  }, [c, token, s]);

  if (phase === "loading")
    return (
      <p role="status" className="flex items-center justify-center gap-2 py-20 text-sm">
        <Loader2 className="h-4 w-4 animate-spin" /> {t("alta.checking")}
      </p>
    );
  if (phase === "missing")
    return <Notice title={t("alta.missingTitle")} body={t("alta.missingBody")} />;
  if (phase === "error" || !state)
    return (
      <Notice title={t("alta.failTitle")} body={t("alta.failBody")}>
        <button type="button" onClick={() => window.location.reload()} className={button}>
          {t("alta.retry")}
        </button>
      </Notice>
    );
  if (state.cancelled)
    return <Notice title={t("alta.cancelledTitle")} body={t("alta.cancelledBody")} />;
  if (!state.card)
    return (
      <Notice title={t("alta.pendingTitle")} body={t("alta.pendingBody")}>
        <a href={state.pay} className={button}>
          {t("alta.submit")} <ArrowRight className="h-4 w-4" />
        </a>
      </Notice>
    );

  const date = state.first_charge
    ? new Date(state.first_charge).toLocaleDateString(
        i18n.language?.startsWith("en") ? "en-GB" : "es-ES",
        { day: "numeric", month: "long", timeZone: "Europe/Madrid" },
      )
    : "";
  const cancel = async () => {
    setBusy(true);
    setFailed(false);
    const r = await cancelSignup(c, token).catch(() => null);
    setBusy(false);
    if (r) setState(r);
    else setFailed(true);
  };
  return (
    <Notice title={t("alta.doneTitle")} body={t("alta.doneBody", { date })}>
      <a href={PANEL_URL} className={button}>
        {t("alta.panel")} <ArrowRight className="h-4 w-4" />
      </a>
      {asking ? (
        <div className="rounded-2xl border border-border p-4 text-sm">
          <p>{t("alta.cancelAsk")}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              disabled={busy}
              onClick={cancel}
              className="py-2 font-semibold text-destructive underline"
            >
              {t("alta.cancelYes")}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setAsking(false)}
              className="py-2 font-semibold underline"
            >
              {t("alta.cancelNo")}
            </button>
          </div>
          {failed && (
            <p role="alert" className="mt-3 text-destructive">
              {t("alta.cancelFail")}
            </p>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="py-2 text-sm text-muted-foreground underline"
        >
          {t("alta.cancel")}
        </button>
      )}
    </Notice>
  );
}
