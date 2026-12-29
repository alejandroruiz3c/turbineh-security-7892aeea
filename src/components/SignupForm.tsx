import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight, Loader2 } from "lucide-react";
import { normalizeDomain, validateDomain } from "@/lib/domain";
import { startSignup, type SignupInput } from "@/lib/signup";
import { trackEvent } from "@/lib/analytics";

type FieldKey = "dominio" | "programa" | "nombre" | "empresa" | "nif" | "email" | "telefono";
const FIELDS: { k: FieldKey; type: string; auto: string }[] = [
  { k: "dominio", type: "text", auto: "off" },
  { k: "programa", type: "text", auto: "off" },
  { k: "nombre", type: "text", auto: "name" },
  { k: "empresa", type: "text", auto: "organization" },
  { k: "nif", type: "text", auto: "off" },
  { k: "email", type: "email", auto: "email" },
  { k: "telefono", type: "tel", auto: "tel" },
];

/** The only way in: details, terms and card in Stripe (0 € today). The free report starts on the way back. */
export function SignupForm({
  id,
  domain = "",
  program,
  demo,
}: {
  id: string;
  domain?: string;
  /** Set (even empty) to start with "my account in another program" chosen. */
  program?: string;
  /** Code of a demo link: test card, nothing charged, once per email. */
  demo?: string;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith("en") ? "en" : "es";
  const [form, setForm] = useState<Omit<SignupInput, "lang" | "dominio" | "programa">>({
    nombre: "",
    empresa: "",
    email: "",
    telefono: "",
    nif: "",
    acepto: false,
    hp: "",
  });
  // The domain analysed above fills the field until the person edits it here
  const [ownDomain, setOwnDomain] = useState<string | null>(null);
  const [account, setAccount] = useState(program !== undefined);
  const [programa, setPrograma] = useState(program ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const value = (k: FieldKey) =>
    k === "dominio" ? (ownDomain ?? domain) : k === "programa" ? programa : form[k];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrors({});
    setMessage(null);
    const dominio = normalizeDomain(value("dominio"));
    const bad = account ? null : validateDomain(dominio);
    if (account && programa.trim().length < 2) {
      setErrors({ programa: t("alta.programError") });
      return;
    }
    if (bad) {
      setErrors({ dominio: t(`domainInput.errors.${bad}`) });
      return;
    }
    setLoading(true);
    trackEvent("unlock_clicked", { lang, meta: account ? { account: true } : { domain: dominio } });
    try {
      const r = await startSignup({
        ...form,
        ...(account ? { programa: programa.trim() } : { dominio }),
        lang,
        ...(demo ? { demo } : {}),
      });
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

  if (saved)
    return (
      <div role="status">
        <h3 className="text-xl font-semibold">{t("alta.savedTitle")}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{t("alta.savedBody")}</p>
      </div>
    );
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <p>
        <span className="display text-5xl text-brand">0 €</span>{" "}
        <span className="text-sm text-muted-foreground">
          {t(demo ? "alta.demo.today" : "alta.today")}
        </span>
      </p>
      <fieldset>
        <legend className="text-sm font-medium">{t("alta.choice.title")}</legend>
        <div className="mt-1.5 grid gap-2">
          {[false, true].map((a) => (
            <label
              key={String(a)}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${account === a ? "border-brand bg-brand/5" : "border-border bg-background"}`}
            >
              <input
                type="radio"
                name={`${id}-choice`}
                checked={account === a}
                onChange={() => {
                  setAccount(a);
                  setErrors({});
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[color:var(--brand)]"
              />
              <span>
                <b className="font-semibold">
                  {t(a ? "alta.choice.account" : "alta.choice.domain")}
                </b>
                <span className="block text-muted-foreground">
                  {t(a ? "alta.choice.accountHint" : "alta.choice.domainHint")}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {FIELDS.filter(
        (f) =>
          f.k !== (account ? "dominio" : "programa") &&
          !(demo && (f.k === "nif" || f.k === "telefono")),
      ).map(({ k, type, auto }) => (
        <div key={k}>
          <label htmlFor={`${id}-${k}`} className="block text-sm font-medium">
            {t(`alta.fields.${k}`)}
          </label>
          <input
            id={`${id}-${k}`}
            type={type}
            autoComplete={auto}
            required
            maxLength={k === "nif" ? 40 : k === "dominio" ? 253 : k === "programa" ? 80 : 120}
            placeholder={
              k === "dominio" || k === "programa" ? t(`alta.placeholders.${k}`) : undefined
            }
            value={value(k)}
            onChange={(e) =>
              k === "dominio"
                ? setOwnDomain(e.target.value)
                : k === "programa"
                  ? setPrograma(e.target.value)
                  : setForm({ ...form, [k]: e.target.value })
            }
            aria-invalid={Boolean(errors[k])}
            aria-describedby={errors[k] ? `${id}-${k}-error` : undefined}
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          {errors[k] && (
            <p id={`${id}-${k}-error`} className="mt-1 text-sm text-destructive">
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
        <span>{t(demo ? "alta.demo.terms" : "alta.terms")}</span>
      </label>
      {errors.acepto && <p className="text-sm text-destructive">{errors.acepto}</p>}
      <button
        type="submit"
        disabled={loading}
        aria-busy={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cta px-6 py-3.5 text-sm font-semibold text-cta-foreground transition hover:bg-blue-hover disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> {t("alta.loading")}
          </>
        ) : (
          <>
            {t(demo ? "alta.demo.submit" : "alta.submit")} <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
      {message && (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        {demo ? null : `${t("alta.stripe")} `}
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
  );
}
