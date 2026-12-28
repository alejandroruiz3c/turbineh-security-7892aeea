import { createFileRoute, redirect } from "@tanstack/react-router";

// Entrada fija al panel de security: los emails y la web enlazan aquí y solo este archivo sabe dónde está.
export const Route = createFileRoute("/panel")({
  beforeLoad: () => {
    throw redirect({ href: "https://yesai-security-panel.vercel.app/" });
  },
});
