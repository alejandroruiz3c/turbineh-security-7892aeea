import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Calculator, TrendingUp, ShieldAlert, ArrowRight } from "lucide-react";

/**
 * Calculadora simple de valor económico añadido.
 *
 *   Valor ≈ P_brecha × Coste_brecha × Reducción_riesgo
 *
 * El usuario elige tamaño (preajusta P y coste) y nº de sistemas (escala P).
 * Cifras ILUSTRATIVAS para dimensionar el valor; pendientes de fuentes reales
 * antes de publicar. No sustituyen un análisis a medida.
 */

const CTA_URL =
  "https://heart.yesai.pro/?utm_source=security&utm_medium=landing&utm_campaign=ciberseguridad&pkg=ciber#waitlist";

const REDUCTION = 0.45; // % de riesgo que reducen los agentes (estimación)

type Lang = "es" | "en";
type SizeKey = "micro" | "pyme" | "empresa";

// P_base = probabilidad anual estimada de ataque; cost = impacto económico (€).
// P_base anclada en Hiscox 2025 (59% de pymes españolas atacadas en 12 meses),
// escalada por tamaño. Coste: estimación por tamaño (IBM 2026 da 4,99 M$ de media
// global, sesgado a gran empresa). Cifras para dimensionar, no garantía.
const SIZES: Record<SizeKey, { pBase: number; cost: number }> = {
  micro: { pBase: 0.3, cost: 6000 },
  pyme: { pBase: 0.45, cost: 35000 },
  empresa: { pBase: 0.59, cost: 120000 },
};

export function ValueCalculator() {
  const { i18n } = useTranslation();
  const lang: Lang = i18n.language?.startsWith("en") ? "en" : "es";
  const L = COPY[lang];

  const [size, setSize] = useState<SizeKey>("pyme");
  const [systems, setSystems] = useState(3);

  const { pEff, saving } = useMemo(() => {
    const { pBase, cost } = SIZES[size];
    const p = Math.min(pBase + 0.015 * (systems - 1), 0.75);
    return { pEff: p, saving: Math.round(cost * p * REDUCTION) };
  }, [size, systems]);

  const fmt = (n: number) =>
    new Intl.NumberFormat(lang === "en" ? "en-US" : "es-ES", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <section id="calculadora" className="border-t border-border/60 bg-soft">
      <div className="mx-auto max-w-5xl px-4 py-16 md:px-6 md:py-24">
        <div className="mb-8 text-center">
          <p className="kicker text-brand inline-flex items-center justify-center gap-1.5">
            <Calculator className="h-4 w-4" /> {L.kicker}
          </p>
          <h2 className="display mt-3 text-3xl md:text-4xl">{L.title}</h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] text-muted-foreground">{L.subtitle}</p>
        </div>

        <div className="grid items-stretch gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          {/* Inputs */}
          <div className="border border-line-2 bg-card p-6">
            <label className="block text-sm font-medium">{L.sizeLabel}</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(Object.keys(SIZES) as SizeKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSize(k)}
                  className={
                    "rounded-lg border px-2 py-2.5 text-[13px] transition " +
                    (size === k
                      ? "border-brand bg-brand/10 text-brand font-medium"
                      : "border-line-2 bg-white hover:border-brand/40")
                  }
                >
                  {L.sizes[k]}
                </button>
              ))}
            </div>

            <label className="mt-6 flex items-center justify-between text-sm font-medium">
              <span>{L.systemsLabel}</span>
              <span className="tabular-nums text-brand">{systems}</span>
            </label>
            <input
              type="range"
              min={1}
              max={20}
              value={systems}
              onChange={(e) => setSystems(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--brand)]"
            />
            <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
              <span>1</span>
              <span>20</span>
            </div>

            <dl className="mt-6 space-y-1.5 border-t border-line-2 pt-4 text-[13px] text-muted-foreground">
              <div className="flex justify-between">
                <dt className="inline-flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5" /> {L.riskLabel}
                </dt>
                <dd className="tabular-nums">{Math.round(pEff * 100)}%</dd>
              </div>
              <div className="flex justify-between">
                <dt>{L.reductionLabel}</dt>
                <dd className="tabular-nums">{Math.round(REDUCTION * 100)}%</dd>
              </div>
            </dl>
          </div>

          {/* Result */}
          <div className="flex flex-col justify-between border border-brand/30 bg-ink p-6 text-white">
            <div>
              <p className="inline-flex items-center gap-1.5 text-sm text-ice">
                <TrendingUp className="h-4 w-4 text-brand" /> {L.resultLabel}
              </p>
              <p className="display mt-2 text-4xl md:text-5xl">{fmt(saving)}</p>
              <p className="mt-1 text-sm text-grey">{L.perYear}</p>
              <p className="mt-4 text-[13px] leading-relaxed text-grey">{L.resultNote}</p>
            </div>
            <a
              href={CTA_URL}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex items-center justify-center gap-2 bg-brand px-5 py-3 text-base font-medium text-white transition hover:bg-blue-hover"
            >
              {L.cta} <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] text-muted-foreground">{L.disclaimer}</p>
      </div>
    </section>
  );
}

const COPY: Record<
  Lang,
  {
    kicker: string;
    title: string;
    subtitle: string;
    sizeLabel: string;
    sizes: Record<SizeKey, string>;
    systemsLabel: string;
    riskLabel: string;
    reductionLabel: string;
    resultLabel: string;
    perYear: string;
    resultNote: string;
    cta: string;
    disclaimer: string;
  }
> = {
  es: {
    kicker: "Calculadora de valor",
    title: "¿Cuánto te ahorra tenernos?",
    subtitle:
      "Una estimación rápida del valor económico de reducir tu riesgo con nuestros agentes.",
    sizeLabel: "Tu tamaño",
    sizes: { micro: "Autónomo", pyme: "Pyme", empresa: "Empresa" },
    systemsLabel: "Sistemas a proteger",
    riskLabel: "Riesgo anual estimado",
    reductionLabel: "Reducción con los agentes",
    resultLabel: "Ahorro esperado",
    perYear: "al año",
    resultNote:
      "Valor de evitar el coste esperado de un incidente. Con los primeros 24 h gratis, el retorno empieza desde el minuto uno.",
    cta: "Protégete gratis 24 h",
    disclaimer:
      "Estimación para dimensionar el valor, no un análisis a medida ni una garantía. Probabilidad basada en Hiscox 2025; coste de incidente estimado (ref. IBM 2026).",
  },
  en: {
    kicker: "Value calculator",
    title: "How much does having us save you?",
    subtitle: "A quick estimate of the economic value of cutting your risk with our agents.",
    sizeLabel: "Your size",
    sizes: { micro: "Freelancer", pyme: "SMB", empresa: "Enterprise" },
    systemsLabel: "Systems to protect",
    riskLabel: "Estimated annual risk",
    reductionLabel: "Reduction with the agents",
    resultLabel: "Expected saving",
    perYear: "per year",
    resultNote:
      "The value of avoiding the expected cost of an incident. With the first 24 h free, the return starts from minute one.",
    cta: "Get protected free 24 h",
    disclaimer:
      "An estimate to size the value, not a tailored analysis or a guarantee. Probability based on Hiscox 2025; incident cost estimated (ref. IBM 2026).",
  },
};
