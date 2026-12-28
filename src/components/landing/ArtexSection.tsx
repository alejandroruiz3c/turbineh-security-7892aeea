import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";

/** ARTEX: qué es, quién la usó para atacar y cómo la usamos. Cada cifra enlaza a su fuente. */
const FACTS = [
  {
    key: "orgs",
    source: "StepSecurity, 2026",
    href: "https://www.stepsecurity.io/blog/artex-ai-pentesting-tool-attackers-leaked-secrets",
  },
  {
    key: "records",
    source: "StepSecurity, 2026",
    href: "https://www.stepsecurity.io/blog/artex-ai-pentesting-tool-attackers-leaked-secrets",
  },
  {
    key: "cards",
    source: "Euro Weekly News, 2026",
    href: "https://euroweeklynews.com/2026/12/15/spanish-bank-card-scandal-as-millions-of-details-may-have-fallen-into-criminals-hands/",
  },
] as const;

export function ArtexSection() {
  const { t } = useTranslation();
  const points = t("artex.points", { returnObjects: true }) as string[];
  return (
    <section id="artex" aria-labelledby="t-artex" className="scroll-mt-16 bg-ink text-white">
      <div className="mx-auto max-w-6xl px-4 py-20 md:px-6 md:py-28">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <h2 id="t-artex" className="display text-4xl leading-[1.02] md:text-6xl">
            {t("artex.title1")} <span className="text-blue-on-dark">{t("artex.title2")}</span>
          </h2>
          <div>
            <p className="text-[17px] leading-relaxed text-ice">{t("artex.body")}</p>
            <ul className="mt-6 grid gap-3">
              {points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[15px] text-ice">
                  <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-blue-on-dark" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-14 grid gap-8 sm:grid-cols-3">
          {FACTS.map((f) => (
            <div key={f.key} className="border-l border-[color:var(--line-dark)] pl-4">
              <p className="display text-4xl text-blue-on-dark md:text-5xl">
                {t(`artex.facts.${f.key}.v`)}
              </p>
              <p className="mt-2 text-[14px] leading-snug text-ice">
                {t(`artex.facts.${f.key}.d`)}
              </p>
              <a
                href={f.href}
                target="_blank"
                rel="noopener"
                className="mt-2 inline-block text-[12px] text-grey underline decoration-dotted underline-offset-2 hover:text-white"
              >
                {f.source}
              </a>
            </div>
          ))}
        </div>
        <a
          href="#pricing"
          className="mt-12 inline-flex items-center justify-center bg-brand px-6 py-4 text-lg text-white transition hover:bg-blue-hover"
        >
          {t("artex.cta")}
        </a>
      </div>
    </section>
  );
}
