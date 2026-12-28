import { useMemo, useRef, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ShieldCheck, ArrowRight, Lock, Sparkles } from "lucide-react";

/**
 * Agente de prueba embebido en la landing.
 *
 * Versión demostrativa (sin backend): responde a preguntas propuestas sobre
 * cómo se usa el servicio y qué hace por el usuario. A la TERCERA interacción
 * bloquea el chat y empuja al CTA (primer informe gratis, en esta misma página).
 *
 * El operativo real (orquestación de Artex hospedado + alta en el router de
 * yesif) se enchufa después; aquí sólo vive la demo de conversión.
 */

const MAX_TURNS = 3;

type Lang = "es" | "en";
type Bi = { es: string; en: string };
type QA = { id: string; q: Bi; a: Bi };

const INTRO: Bi = {
  es: "Hola, soy tu agente de ciberseguridad. Puedo auditar tus sistemas (propios o de terceros de los que dependes), explicártelo sin tecnicismos y dejarte un plan listo para ejecutar. Pregúntame lo que quieras 👇",
  en: "Hi, I'm your cybersecurity agent. I can audit your systems (your own or the third parties you rely on), explain it in plain language and leave you a ready-to-run plan. Ask me anything 👇",
};

const QAS: QA[] = [
  {
    id: "how",
    q: { es: "¿Cómo lo uso?", en: "How do I use it?" },
    a: {
      es: "Me dices qué sistema quieres revisar y lo audito con Artex por ti. En minutos tienes un dashboard con KPIs claros: qué está expuesto, qué riesgo tiene y qué dinero pones en juego. Tú solo apruebas.",
      en: "You tell me which system to review and I audit it with Artex for you. In minutes you get a dashboard with clear KPIs: what's exposed, how risky it is and what money is at stake. You just approve.",
    },
  },
  {
    id: "what",
    q: { es: "¿Qué hace por mí?", en: "What does it do for me?" },
    a: {
      es: "Detecto los fallos, te los priorizo y preparo un plan de corrección listo para activar — y mi compañero HEART lo ejecuta. No te quedas con un PDF: te quedas con el problema resuelto.",
      en: "I find the flaws, prioritise them and prepare a ready-to-activate fix plan — and my teammate HEART runs it. You don't get a PDF: you get the problem solved.",
    },
  },
  {
    id: "third",
    q: {
      es: "¿Y si el fallo es de un proveedor mío?",
      en: "What if the flaw is in a provider of mine?",
    },
    a: {
      es: "Audito a fondo todo lo que tú controlas en ese proveedor y te doy medidas de contingencia ya, un reporte legal al responsable con base jurídica, y la vía para reclamar contraprestaciones si su fallo te perjudica. Te acompaño en todo el proceso.",
      en: "I fully audit everything you control on that provider and give you contingency measures now, a legal report to the party responsible with a clear legal basis, and the path to claim compensation if their failure harms you. I guide you through the whole process.",
    },
  },
  {
    id: "price",
    q: { es: "¿Cuánto cuesta?", en: "How much is it?" },
    a: {
      es: "Guardas tu tarjeta sin que te cobremos nada, y tu primer informe con sus entregables es gratis. Después los usas con tu propia IA o nos pides que lo resolvamos, a 10 €/hora. Los siguientes análisis también son a 10 €/hora. Sin cuotas ni permanencia.",
      en: "You save your card with no charge, and your first report with its deliverables is free. Then you use them with your own AI or ask us to fix it, at €10/hour. Further analyses are also €10/hour. No subscriptions, no lock-in.",
    },
  },
];

type Msg = { role: "user" | "agent"; text: string };

export function CyberAgentDemo() {
  const { i18n } = useTranslation();
  const lang: Lang = i18n.language?.startsWith("en") ? "en" : "es";

  const [messages, setMessages] = useState<Msg[]>([]);
  const [turns, setTurns] = useState(0);
  const [askedIds, setAskedIds] = useState<string[]>([]);
  const endRef = useRef<HTMLDivElement | null>(null);

  const locked = turns >= MAX_TURNS;
  const remaining = useMemo(() => QAS.filter((qa) => !askedIds.includes(qa.id)), [askedIds]);

  useEffect(() => {
    // Sin esto, la página salta al chat nada más abrirse y no se ve la portada.
    if (messages.length === 0) return;
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, locked]);

  function ask(qa: QA) {
    if (locked) return;
    setAskedIds((p) => [...p, qa.id]);
    setMessages((p) => [
      ...p,
      { role: "user", text: qa.q[lang] },
      { role: "agent", text: qa.a[lang] },
    ]);
    setTurns((n) => n + 1);
  }

  const L = COPY[lang];

  return (
    <section id="agente" className="border-t border-border/60 bg-white">
      <div className="mx-auto max-w-3xl px-4 py-16 md:px-6 md:py-24">
        <div className="mb-6 text-center">
          <p className="kicker text-brand">{L.kicker}</p>
          <h2 className="display mt-3 text-3xl md:text-4xl">{L.title}</h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] text-muted-foreground">{L.subtitle}</p>
        </div>

        <div className="overflow-hidden border border-line-2 bg-card shadow-[0_30px_60px_-30px_rgba(23,23,23,0.25)]">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-line-2 px-4 py-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="flex flex-col leading-tight">
              <b className="text-sm">{L.agentName}</b>
              <small className="text-[12px] text-muted-foreground">{L.status}</small>
            </span>
            <span className="ml-auto text-[11px] text-muted-foreground">
              {Math.min(turns, MAX_TURNS)}/{MAX_TURNS}
            </span>
          </div>

          {/* Conversation */}
          <div className="max-h-[360px] space-y-3 overflow-y-auto px-4 py-4">
            <Bubble role="agent">{INTRO[lang]}</Bubble>
            {messages.map((m, i) => (
              <Bubble key={i} role={m.role}>
                {m.text}
              </Bubble>
            ))}
            <div ref={endRef} />
          </div>

          {/* Input area: proposed questions OR CTA */}
          <div className="border-t border-line-2 bg-soft px-4 py-4">
            {!locked ? (
              <>
                <p className="mb-2 text-[12px] font-medium text-muted-foreground">{L.pick}</p>
                <div className="flex flex-wrap gap-2">
                  {remaining.map((qa) => (
                    <button
                      key={qa.id}
                      type="button"
                      onClick={() => ask(qa)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line-2 bg-white px-3.5 py-2 text-sm transition hover:border-brand hover:text-brand"
                    >
                      {qa.q[lang]}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-brand/30 bg-white p-4 text-center">
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
                  <Sparkles className="h-4 w-4 text-brand" /> {L.ctaTitle}
                </p>
                <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-muted-foreground">
                  {L.ctaBody}
                </p>
                <a
                  href="#pricing"
                  className="mt-3 inline-flex items-center justify-center gap-2 bg-cta px-5 py-3 text-base font-medium text-cta-foreground transition hover:bg-blue-hover"
                >
                  {L.ctaButton} <ArrowRight className="h-4 w-4" />
                </a>
                <p className="mt-2 inline-flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
                  <Lock className="h-3 w-3" /> {L.ctaFine}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Bubble({ role, children }: { role: "user" | "agent"; children: React.ReactNode }) {
  const isUser = role === "user";
  return (
    <div className={isUser ? "flex justify-end" : "flex justify-start"}>
      <div
        className={
          isUser
            ? "max-w-[85%] rounded-2xl rounded-br-sm bg-ink px-4 py-2.5 text-[14.5px] leading-relaxed text-white"
            : "max-w-[85%] rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-[14.5px] leading-relaxed text-foreground shadow-[inset_0_0_0_1px_var(--line-2)]"
        }
      >
        {children}
      </div>
    </div>
  );
}

const COPY: Record<Lang, Record<string, string>> = {
  es: {
    kicker: "Pruébalo ahora",
    title: "Habla con el agente",
    subtitle: "Una versión de prueba. Pregúntale cómo trabaja y qué hace por ti antes de empezar.",
    agentName: "Agente de ciberseguridad",
    status: "demo · en línea",
    pick: "Elige una pregunta:",
    ctaTitle: "¿Listo para que lo haga de verdad en lo tuyo?",
    ctaBody:
      "Tu primer informe es gratis. Después, lo resuelves con tu IA o te lo resolvemos a 10 €/h.",
    ctaButton: "Pedir mi informe gratis",
    ctaFine: "Tarjeta sin cargo hoy.",
  },
  en: {
    kicker: "Try it now",
    title: "Talk to the agent",
    subtitle: "A demo version. Ask how it works and what it does for you before you start.",
    agentName: "Cybersecurity agent",
    status: "demo · online",
    pick: "Pick a question:",
    ctaTitle: "Ready for it to do this for real on your systems?",
    ctaBody: "Your first report is free. Then you fix it with your AI or we fix it at €10/h.",
    ctaButton: "Get my free report",
    ctaFine: "Card, no charge today.",
  },
};
