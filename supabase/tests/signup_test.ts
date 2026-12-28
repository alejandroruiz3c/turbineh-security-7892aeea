import { signupWithCard } from "../functions/_shared/signup.ts";

const eq = (a: unknown, b: unknown) => {
  if (JSON.stringify(a) !== JSON.stringify(b))
    throw new Error(`${JSON.stringify(a)} != ${JSON.stringify(b)}`);
};
const reply = (status: number, body: unknown) =>
  (() => Promise.resolve(new Response(JSON.stringify(body), { status }))) as typeof fetch;
const ok = {
  service: "security",
  card: true,
  email: "a@b.co",
  nombre: "Ana",
  empresa: "Sol",
  telefono: "600",
};

Deno.test("free report: only with a saved card of a security sign-up", async () => {
  eq(await signupWithCard("abc", "tk", reply(200, ok)), {
    ok: true,
    signup: { email: "a@b.co", name: "Ana", company: "Sol", phone: "600" },
  });
  for (const s of [
    { ...ok, card: false },
    { ...ok, service: undefined },
    { ...ok, card: "true" },
  ])
    eq(await signupWithCard("abc", "tk", reply(200, s)), { ok: false, reason: "card" });
  eq(await signupWithCard("abc", "mala", reply(403, {})), { ok: false, reason: "card" });
  eq(await signupWithCard(undefined, "tk", reply(200, ok)), { ok: false, reason: "card" });
});
Deno.test("free report: if the sign-up service is down, nothing starts", async () => {
  eq(await signupWithCard("abc", "tk", reply(502, {})), { ok: false, reason: "down" });
  eq(await signupWithCard("abc", "tk", (() => Promise.reject(new Error("x"))) as typeof fetch), {
    ok: false,
    reason: "down",
  });
});
