import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { ExitLogo } from "@/components/ExitLogo";
import { SignupForm } from "@/components/SignupForm";
import { normalizeDomain, validateDomain } from "@/lib/domain";
import { cancelSignup, readSignup, startFreeReport, type SignupState } from "@/lib/signup";

// Without parameters: the offer and its form. With ?c=&t= (back from Stripe or from an email): the state of that sign-up.
export const Route = createFileRoute("/alta")({
  head: () => ({
    meta: [
      { title: "Tu primer informe, gratis — yesAI Security" },
      { name: "robots", content: "noindex" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: AltaPage,
});

const PANEL_URL = "/panel";
const button =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cta px-6 py-3.5 text-sm font-semibold text-cta-foreground transition hover:bg-blue-hover disabled:cursor-not-allowed disabled:opacity-70";

function AltaPage() {
  const [link, setLink] = useState<{ c: string; t: string; s: string | null } | null>(null);
  const [demo, setDemo] = useState<string | undefined>();
  const [program, setProgram] = useState<string | undefined>();
  const [ready, setReady] = useState(false);
  // Read from the address itself: the router would turn an all-digits code into a number
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const c = q.get("c");
    const t = q.get("t");
    if (c && t) setLink({ c, t, s: q.get("session_id") });
    setDemo(q.get("demo") || undefined);
    setProgram(q.get("revisar")?.slice(0, 80) ?? undefined);
    setReady(true);
  }, []);
  return (
    <div className="min-h-screen bg-soft text-foreground">
      <div className="mx-auto max-w-4xl px-4 py-10 md:px-6">
        <div className="mb-8 flex justify-center">
          <ExitLogo />
        </div>
        {!ready ? null : link ? <Status {...link} /> : <Offer demo={demo} program={program} />}
      </div>
    </div>
  );
}

function DemoCard() {
  const { t } = useTranslation();
  const rows = t("alta.demo.card", { returnObjects: true }) as string[][];
  return (
    <dl className="mt-6 rounded-2xl border border-border bg-soft p-4 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 py-1.5">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="text-right font-semibold tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Offer({ demo, program }: { demo?: string; program?: string }) {
  const { t } = useTranslation();
  const bullets = t(demo ? "alta.demo.bullets" : "alta.bullets", {
    returnObjects: true,
  }) as string[];
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="p-6 md:p-10">
          <h1 className="display text-4xl md:text-5xl">
            {t(demo ? "alta.demo.title" : "alta.title")}
          </h1>
          <p className="mt-4 text-base text-muted-foreground">
            {t(demo ? "alta.demo.body" : "alta.body")}
          </p>
          {demo && <DemoCard />}
          <ul className="mt-6 space-y-3">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-border bg-soft p-6 md:border-l md:border-t-0 md:p-10">
          <SignupForm id="alta" demo={demo} program={program} />
        </div>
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

function FreeReport({ c, t: token, domain }: { c: string; t: string; domain: string }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith("en") ? "en" : "es";
  const navigate = useNavigate();
  const [raw, setRaw] = useState(domain);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const start = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const n = normalizeDomain(raw);
    const bad = validateDomain(n);
    if (bad) return setMessage(t(`domainInput.errors.${bad}`));
    setBusy(true);
    setMessage(null);
    const r = await startFreeReport({ c, t: token, domain: n, lang }).catch(() => ({
      error: "error" as const,
    }));
    if ("id" in r)
      return navigate({ to: "/verify/$id", params: { id: r.id }, search: { lang } as never });
    setMessage(t(`alta.start.${r.error}`));
    setBusy(false);
  };
  return (
    <form onSubmit={start} noValidate className="space-y-3 text-left">
      <label htmlFor="report-domain" className="block text-sm font-medium">
        {t("alta.fields.dominio")}
      </label>
      <input
        id="report-domain"
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        autoComplete="off"
        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
      />
      <button type="submit" disabled={busy} aria-busy={busy} className={button}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {t("alta.start.button")}
        {busy ? null : <ArrowRight className="h-4 w-4" />}
      </button>
      {message && (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      )}
    </form>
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
      <Notice
        title={t(state.demo ? "alta.demo.pendingTitle" : "alta.pendingTitle")}
        body={t(state.demo ? "alta.demo.pendingBody" : "alta.pendingBody")}
      >
        {state.demo && <DemoCard />}
        <a href={state.pay} className={button}>
          {t(state.demo ? "alta.demo.submit" : "alta.submit")} <ArrowRight className="h-4 w-4" />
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
    <Notice
      title={t(state.demo ? "alta.demo.doneTitle" : "alta.doneTitle")}
      body={t(
        `alta.${state.demo ? "demo." : ""}${state.programa ? "doneAccountBody" : "doneBody"}`,
        { date, programa: state.programa, interpolation: { escapeValue: false } },
      )}
    >
      {state.programa && (
        <>
          <a href={`${PANEL_URL}?revisar=${encodeURIComponent(state.programa)}`} className={button}>
            {t("alta.reviewAccount")} <ArrowRight className="h-4 w-4" />
          </a>
          <p className="pt-4 text-sm font-semibold">{t("alta.alsoReport")}</p>
        </>
      )}
      <FreeReport c={c} t={token} domain={state.dominio ?? ""} />
      <a href={PANEL_URL} className="block py-2 text-sm font-semibold underline">
        {t("alta.panel")}
      </a>
      {state.demo ? null : asking ? (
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
