import { createHash, randomInt } from "node:crypto";
import { createChallenge, verifySolution } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";

const GELDIG_MS = 20 * 60 * 1000;
// Alleen binnen deze serverinstantie. Zonder database is dit een extra drempel, geen harde garantie.
const gebruikt = new Map();

const sleutels = (geheim) => ({
  hmacSignatureSecret: createHash("sha256").update(`captcha:${geheim}`).digest("hex"),
  hmacKeySignatureSecret: createHash("sha256").update(`captcha-key:${geheim}`).digest("hex"),
});

export function maakOpgave(geheim, nu = Date.now()) {
  return createChallenge({
    algorithm: "PBKDF2/SHA-256",
    cost: 2000,
    counter: randomInt(1500, 3000),
    deriveKey,
    expiresAt: Math.floor((nu + GELDIG_MS) / 1000),
    ...sleutels(geheim),
  });
}

/** Geeft een eenmalig kenmerk terug als de oplossing klopt, anders null. */
export async function controleerCaptcha(payload, geheim, nu = Date.now()) {
  if (typeof payload !== "string" || payload.length > 6000) return null;
  try {
    const { challenge, solution } = JSON.parse(Buffer.from(payload, "base64").toString("utf8"));
    if (!challenge?.signature || !(challenge.parameters?.expiresAt * 1000 > nu)) return null;
    if (gebruikt.has(challenge.signature)) return null;
    const uitslag = await verifySolution({ challenge, solution, deriveKey, ...sleutels(geheim) });
    return uitslag.verified === true ? challenge.signature : null;
  } catch {
    return null;
  }
}

/** Reserveert het kenmerk; false als een gelijktijdige aanvraag het al gebruikt. */
export function reserveer(kenmerk, nu = Date.now()) {
  for (const [k, tot] of gebruikt) if (tot < nu) gebruikt.delete(k);
  if (gebruikt.has(kenmerk)) return false;
  gebruikt.set(kenmerk, nu + GELDIG_MS);
  return true;
}

export const geefVrij = (kenmerk) => gebruikt.delete(kenmerk);
