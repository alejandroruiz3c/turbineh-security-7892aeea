import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { initI18n } from "../i18n";
import { useTranslation } from "react-i18next";

initI18n();

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="display text-7xl text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="display text-xl text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#ffffff" },
      { name: "robots", content: "index,follow" },
      { title: "Los datos de tu tarjeta ya son públicos — yesAI Security" },
      {
        name: "description",
        content:
          "Evita el secuestro de tu negocio online. Diagnóstico de exposición web con IA en minutos y plan de acción claro. Sin conocimientos técnicos.",
      },
      {
        name: "keywords",
        content:
          "diagnóstico exposición web, ciberseguridad para negocios, seguridad web con IA, suplantación de marca, phishing, DNS, SPF DKIM DMARC, hardening web, yesAI Security, yesAI",
      },
      { name: "author", content: "yesAI" },
      { name: "application-name", content: "yesAI Security" },
      // Geo hints
      { name: "geo.region", content: "ES" },
      { name: "geo.placename", content: "España" },
      // Open Graph
      { property: "og:site_name", content: "yesAI Security" },
      { property: "og:title", content: "Los datos de tu tarjeta ya son públicos — yesAI Security" },
      {
        property: "og:description",
        content:
          "Evita el secuestro de tu negocio online. Diagnóstico externo automatizado con IA y plan de acción claro.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_ES" },
      { property: "og:locale:alternate", content: "en_US" },
      // Twitter
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Los datos de tu tarjeta ya son públicos — yesAI Security",
      },
      {
        name: "twitter:description",
        content:
          "Diagnóstico externo automatizado con IA y plan de acción claro. Sin conocimientos técnicos.",
      },
      {
        name: "description",
        content:
          "Audita la ciberseguridad de cualquier software para corregirlo con IA o reportarlo. Primer informe gratis.",
      },
      {
        property: "og:description",
        content:
          "Audita la ciberseguridad de cualquier software para corregirlo con IA o reportarlo. Primer informe gratis.",
      },
      {
        name: "twitter:description",
        content:
          "Audita la ciberseguridad de cualquier software para corregirlo con IA o reportarlo. Primer informe gratis.",
      },
      {
        property: "og:image",
        content: "https://security.yesai.pro/og-image.png",
      },
      {
        name: "twitter:image",
        content: "https://security.yesai.pro/og-image.png",
      },
    ],
    links: [
      {
        rel: "preload",
        href: "/fonts/Geist-Variable.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "canonical", href: "/" },
      { rel: "alternate", hrefLang: "es", href: "/?lang=es" },
      { rel: "alternate", hrefLang: "en", href: "/?lang=en" },
      { rel: "alternate", hrefLang: "x-default", href: "/" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: "yesAI",
              url: "https://yesai.pro",
              description:
                "Diagnóstico de exposición web con IA. Ciberseguridad accesible para pymes y negocios online.",
              areaServed: ["ES", "EU", "LATAM"],
            },
            {
              "@type": "WebSite",
              name: "yesAI Security",
              url: "/",
              inLanguage: ["es", "en"],
            },
            {
              "@type": "Service",
              name: "Diagnóstico de Exposición Web",
              provider: { "@type": "Organization", name: "yesAI", url: "https://yesai.pro" },
              areaServed: ["ES", "EU", "LATAM"],
              serviceType: "Cybersecurity assessment",
              description:
                "Análisis externo automatizado con IA de la exposición pública de un dominio, con plan de acción priorizado.",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "EUR",
                availability: "https://schema.org/InStock",
              },
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const lang = i18n.language?.startsWith("en") ? "en" : "es";
  return (
    <html lang={lang}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
