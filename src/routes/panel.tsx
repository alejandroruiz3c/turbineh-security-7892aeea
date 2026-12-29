import { createFileRoute, redirect } from "@tanstack/react-router";

// Entrada fija al panel de security: los emails y la web enlazan aquí y solo este archivo sabe dónde está.
// ?revisar=<programa> abre directamente la revisión de esa cuenta.
export const Route = createFileRoute("/panel")({
  beforeLoad: ({ location }) => {
    const program = (location.search as Record<string, unknown>).revisar;
    const q =
      program === undefined ? "" : `?revisar=${encodeURIComponent(String(program).slice(0, 80))}`;
    throw redirect({ href: `https://yesai-security-panel.vercel.app/${q}` });
  },
});
