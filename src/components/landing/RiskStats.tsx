import { useTranslation } from "react-i18next";

/**
 * Franja de KPIs de riesgo con fuente primaria citada.
 * Cada dato enlaza a su fuente; actualizar el año/cifra junto al enlace.
 */

type Lang = "es" | "en";

type Stat = {
  value: string;
  label: Record<Lang, string>;
  source: string;
  href: string;
};

const STATS: Stat[] = [
  {
    value: "59%",
    label: {
      es: "de las pymes españolas sufrió un ciberataque en el último año",
      en: "of Spanish SMBs suffered a cyberattack in the last year",
    },
    source: "Hiscox 2025",
    href: "https://www.hiscox.es/informe-de-ciberpreparacion-de-hiscox-2025",
  },
  {
    value: "48%",
    label: {
      es: "de las brechas ya implican a un proveedor externo",
      en: "of breaches now involve a third-party provider",
    },
    source: "Verizon DBIR 2026",
    href: "https://www.verizon.com/about/news/breach-industry-wide-dbir-finds",
  },
  {
    value: "247",
    label: {
      es: "días de media en detectar y contener una brecha",
      en: "days on average to detect and contain a breach",
    },
    source: "IBM 2026",
    href: "https://www.ibm.com/reports/data-breach",
  },
  {
    value: "+26%",
    label: {
      es: "más incidentes en España en 2025 (122.223 gestionados)",
      en: "more incidents in Spain in 2025 (122,223 handled)",
    },
    source: "INCIBE 2025",
    href: "https://www.incibe.es/incibe/sala-de-prensa/incibe-detecto-mas-de-122000-incidentes-de-ciberseguridad-en-2025",
  },
];

export function RiskStats() {
  const { i18n } = useTranslation();
  const lang: Lang = i18n.language?.startsWith("en") ? "en" : "es";

  return (
    <section className="border-t border-border/60 bg-ink text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.source} className="border-l border-[color:var(--line-dark)] pl-4">
              <p className="display text-4xl md:text-5xl text-blue-on-dark">{s.value}</p>
              <p className="mt-2 text-[14px] leading-snug text-ice">{s.label[lang]}</p>
              <a
                href={s.href}
                target="_blank"
                rel="noopener"
                className="mt-2 inline-block text-[11px] text-grey underline decoration-dotted underline-offset-2 hover:text-white"
              >
                {s.source}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
