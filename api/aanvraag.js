import { controleer } from "../lib/aanvraag.js";
import { controleerCaptcha, geefVrij, maakOpgave, reserveer } from "../lib/captcha.js";
import { verstuur } from "../lib/mail.js";

const MAX_BYTES = 20_000;
const VENSTER_MS = 10 * 60 * 1000;
const MAX_PER_VENSTER = 10;
const teller = new Map();

/** live = echt versturen, test = niets versturen (alleen proefversie), uit = niet ingesteld. */
export function stand(env) {
  if (env.SMTP_PASSWORD && env.CAPTCHA_SECRET) return { modus: "live", geheim: env.CAPTCHA_SECRET };
  if (env.VERCEL_ENV === "production") return { modus: "uit" };
  return { modus: "test", geheim: `test:${env.VERCEL_DEPLOYMENT_ID || "lokaal"}` };
}

const json = (status, data) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

function teVaak(req, nu) {
  const ip = req.headers.get("x-real-ip") || "onbekend";
  for (const [k, v] of teller) if (v.tot < nu) teller.delete(k);
  const t = teller.get(ip) || { n: 0, tot: nu + VENSTER_MS };
  t.n += 1;
  teller.set(ip, t);
  return t.n > MAX_PER_VENSTER;
}

function eigenHerkomst(req) {
  try {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    return new URL(req.headers.get("origin")).host === host;
  } catch {
    return false;
  }
}

/** Opgave voor de captcha. */
export async function GET() {
  const s = stand(process.env);
  if (s.modus === "uit") return json(503, { fout: "niet_beschikbaar" });
  return json(200, { modus: s.modus, opgave: await maakOpgave(s.geheim) });
}

/** Aanvraag ontvangen, controleren en mailen. */
export async function POST(req) {
  const s = stand(process.env);
  if (s.modus === "uit") return json(503, { fout: "niet_beschikbaar" });
  if (!eigenHerkomst(req)) return json(403, { fout: "geweigerd" });
  if (teVaak(req, Date.now())) return json(429, { fout: "te_vaak" });

  let b;
  try {
    if (Number(req.headers.get("content-length")) > MAX_BYTES) return json(413, { fout: "te_groot" });
    const ruw = await req.text();
    if (Buffer.byteLength(ruw) > MAX_BYTES) return json(413, { fout: "te_groot" });
    b = JSON.parse(ruw);
  } catch {
    return json(400, { fout: "ongeldig" });
  }
  if (!b || typeof b !== "object" || b.website) return json(400, { fout: "ongeldig" });

  const { fouten, aanvraag } = controleer(b);
  if (fouten) return json(422, { fout: "velden", velden: fouten });

  const kenmerk = await controleerCaptcha(b.captcha, s.geheim);
  if (!kenmerk || !reserveer(kenmerk)) return json(400, { fout: "captcha" });

  if (s.modus === "test") return json(200, { ok: true, test: true });
  if (await verstuur(aanvraag, process.env)) return json(200, { ok: true });
  geefVrij(kenmerk);
  return json(502, { fout: "mail" });
}
