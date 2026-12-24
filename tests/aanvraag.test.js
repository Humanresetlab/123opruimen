import test from "node:test";
import assert from "node:assert/strict";
import { solveChallenge } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import { GET, POST, stand } from "../api/aanvraag.js";
import { controleer } from "../lib/aanvraag.js";
import { controleerCaptcha, maakOpgave } from "../lib/captcha.js";
import { verstuur } from "../lib/mail.js";

const goed = { naam: "Test Persoon", telefoon: "06 12345678", email: "test@example.com", plaats: "Teststad", dienst: "Opslag", omschrijving: "Een bank en twee kasten.", akkoord: true };
const los = async (opgave) => {
  const solution = await solveChallenge({ challenge: opgave, deriveKey });
  return Buffer.from(JSON.stringify({ challenge: opgave, solution })).toString("base64");
};
let ip = 0;
const post = (body, extra = {}) => POST(new Request("https://proef.test/api/aanvraag", {
  method: "POST", body: typeof body === "string" ? body : JSON.stringify(body),
  headers: { origin: "https://proef.test", host: "proef.test", "x-real-ip": `10.0.0.${++ip}`, ...extra },
}));
const captcha = async () => los((await (await GET()).json()).opgave);

test("geldige aanvraag in testmodus wordt aangenomen maar niet verstuurd", async () => {
  const r = await post({ ...goed, captcha: await captcha() });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, test: true });
});

test("dezelfde captcha werkt geen tweede keer", async () => {
  const c = await captcha();
  assert.equal((await post({ ...goed, captcha: c })).status, 200);
  assert.equal((await post({ ...goed, captcha: c })).status, 400);
});

test("ontbrekende, vervalste en verlopen captcha worden geweigerd", async () => {
  assert.equal((await post(goed)).status, 400);
  const vals = await los(await maakOpgave("ander geheim"));
  assert.equal((await post({ ...goed, captcha: vals })).status, 400);
  const c = await los(await maakOpgave("g"));
  assert.ok(await controleerCaptcha(c, "g"));
  assert.equal(await controleerCaptcha(c, "g", Date.now() + 21 * 60 * 1000), null);
});

test("vreemde herkomst, honeypot, kapotte en te grote invoer", async () => {
  assert.equal((await post(goed, { origin: "https://kwaad.test" })).status, 403);
  assert.equal((await post({ ...goed, website: "x" })).status, 400);
  assert.equal((await post("{")).status, 400);
  assert.equal((await post("null")).status, 400);
  assert.equal((await post({ ...goed, omschrijving: "x".repeat(21000) })).status, 413);
});

test("veldcontrole", async () => {
  const r = await post({ ...goed, email: "geen-mail", akkoord: false });
  assert.equal(r.status, 422);
  assert.deepEqual(Object.keys((await r.json()).velden), ["email", "akkoord"]);
  assert.ok(controleer({}).fouten.naam);
  assert.ok(controleer({ ...goed, omschrijving: "x".repeat(3001) }).fouten.omschrijving);
  assert.equal(controleer({ ...goed, naam: "A\r\nBcc: x@example.com" }).aanvraag.naam, "A Bcc: x@example.com");
});

test("na tien pogingen volgt een pauze", async () => {
  for (let i = 0; i < 10; i++) assert.equal((await post(goed, { "x-real-ip": "10.9.9.9" })).status, 400);
  assert.equal((await post(goed, { "x-real-ip": "10.9.9.9" })).status, 429);
});

test("productie zonder instellingen meldt een fout en doet nooit alsof", async () => {
  assert.equal(stand({ VERCEL_ENV: "production" }).modus, "uit");
  assert.equal(stand({ VERCEL_ENV: "production", SMTP_PASSWORD: "x" }).modus, "uit");
  assert.equal(stand({ SMTP_PASSWORD: "x", CAPTCHA_SECRET: "y" }).modus, "live");
  process.env.VERCEL_ENV = "production";
  assert.equal((await GET()).status, 503);
  assert.equal((await post(goed)).status, 503);
  delete process.env.VERCEL_ENV;
});

test("mail: antwoordadres is de aanvrager, en alleen aangenomen mail telt", async () => {
  const { aanvraag } = controleer(goed);
  let bericht;
  const nep = (sendMail) => () => ({ sendMail, close() {} });
  assert.equal(await verstuur(aanvraag, {}, nep(async (m) => ((bericht = m), { accepted: [m.to] }))), true);
  assert.equal(bericht.replyTo.address, "test@example.com");
  assert.equal(await verstuur(aanvraag, {}, nep(async () => ({ accepted: [] }))), false);
  const log = console.error; let regels = "";
  console.error = (...a) => (regels += JSON.stringify(a));
  assert.equal(await verstuur(aanvraag, {}, nep(async () => { throw Object.assign(new Error("test@example.com"), { code: "EAUTH" }); })), false);
  console.error = log;
  assert.ok(regels.includes("EAUTH") && !regels.includes("example.com"));
});
