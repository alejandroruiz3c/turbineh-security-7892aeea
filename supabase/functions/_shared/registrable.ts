import { getDomain } from "https://esm.sh/tldts@7.6.10";

/** Registrable domain by the Public Suffix List, private section included (app.vercel.app is its own domain). */
export const registrableDomain = (host: string): string | null =>
  getDomain(host, { allowPrivateDomains: true, validateHostname: true });
