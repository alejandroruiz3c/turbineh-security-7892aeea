// Which mailboxes prove control of the host to analyse: the host itself or the registrable domain above it.
// crm.acme.co.uk -> ["crm.acme.co.uk", "acme.co.uk"]; never a public suffix (co.uk, vercel.app).
export function mailDomains(host: string, registrable: string | null): string[] {
  const h = host.toLowerCase();
  const r = registrable?.toLowerCase();
  if (!r || h === r || !h.endsWith(`.${r}`)) return [h];
  return [r, h];
}
