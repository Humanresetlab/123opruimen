import "/vendor/altcha-nl.js";
import "/vendor/altcha.js";

const f = document.querySelector("#formulier");
const knop = f.querySelector("button[type=submit]");
const melding = document.querySelector("#melding");
const widget = document.querySelector("altcha-widget");
const API = "/api/aanvraag";
let captcha = "";

$altcha.algorithms.set("PBKDF2/SHA-256", () => new Worker("/vendor/altcha-pbkdf2.js"));

// De widget haalt zijn opgave op via onze eigen route; die vertelt ook of dit de testversie is.
const haalOpgave = async (...a) => {
  const r = await fetch(...a);
  if (!r.ok) { toon("uit"); return r; }
  const d = await r.json();
  document.querySelector("#testbalk").hidden = d.modus !== "test";
  return Response.json(d.opgave);
};
await customElements.whenDefined("altcha-widget");
widget.configure({ challenge: API, fetch: haalOpgave, language: "nl", humanInteractionSignature: false });
widget.addEventListener("statechange", (e) => {
  captcha = e.detail.state === "verified" ? e.detail.payload : "";
  if (captcha) fout("captcha", "");
});

const TEKST = {
  mail: "Je aanvraag is niet verstuurd. Alles wat je hebt ingevuld staat er nog. Probeer het opnieuw, of neem direct contact op:",
  uit: "Het formulier werkt nu even niet. Neem direct contact op, dan helpen we je verder:",
  te_vaak: "Je hebt het te vaak achter elkaar geprobeerd. Wacht tien minuten, of neem direct contact op:",
};
function toon(soort) {
  melding.querySelector("p").textContent = TEKST[soort] || TEKST.mail;
  melding.hidden = false;
}
function fout(naam, tekst) {
  const p = document.querySelector(`#fout-${naam}`);
  if (!p) return;
  p.textContent = tekst;
  const veld = f.elements[naam];
  if (veld?.setAttribute) tekst ? veld.setAttribute("aria-invalid", "true") : veld.removeAttribute("aria-invalid");
}
function bezig(aan) {
  knop.disabled = aan;
  knop.setAttribute("aria-busy", String(aan));
  knop.textContent = aan ? "Versturen..." : "Aanvraag versturen";
}
// Kan de server niet mailen, laat dan niemand voor niets een formulier invullen.
const status = await fetch(API).then((r) => r.status, () => 0);
if (status === 503) {
  document.querySelector("#invullen").hidden = true;
  document.querySelector("#dicht").hidden = false;
}

const LEEG = {
  naam: "Vul je naam in.", telefoon: "Vul een geldig telefoonnummer in.", email: "Vul een geldig e-mailadres in.",
  dienst: "Kies een soort opdracht.", omschrijving: "Omschrijf kort wat er moet gebeuren.",
  akkoord: "Geef toestemming, anders mogen we geen contact opnemen.",
};
function toonFouten(velden) {
  for (const naam of Object.keys(velden)) fout(naam, velden[naam]);
  const eerste = Object.keys(velden)[0];
  (f.elements[eerste]?.focus ? f.elements[eerste] : widget).focus?.();
}
f.addEventListener("input", (e) => e.target.name && fout(e.target.name, ""));

f.addEventListener("submit", async (e) => {
  e.preventDefault();
  melding.hidden = true;
  const velden = {};
  for (const [naam, tekst] of Object.entries(LEEG)) if (!f.elements[naam].checkValidity()) velden[naam] = tekst;
  if (!captcha) velden.captcha = "Vink aan dat je geen robot bent.";
  if (Object.keys(velden).length) return toonFouten(velden);

  const d = Object.fromEntries(["naam", "telefoon", "email", "plaats", "dienst", "omschrijving", "website"].map((n) => [n, f.elements[n].value]));
  bezig(true);
  try {
    const r = await fetch(API, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...d, akkoord: f.elements.akkoord.checked, captcha }),
      signal: AbortSignal.timeout(30000),
    });
    const u = await r.json().catch(() => ({}));
    if (r.ok && u.ok) {
      const klaar = document.querySelector("#klaar");
      if (u.test) klaar.querySelector("p").textContent = "Dit is de testversie: alles werkt, maar er is geen mail verstuurd.";
      document.querySelector("#invullen").hidden = true;
      klaar.hidden = false;
      klaar.querySelector("h2").focus();
      return;
    }
    if (u.fout === "velden") toonFouten(u.velden);
    else if (u.fout === "captcha") { fout("captcha", "De controle is verlopen. Vink het vakje opnieuw aan."); widget.reset(); }
    else { toon({ te_vaak: "te_vaak", niet_beschikbaar: "uit" }[u.fout] || "mail"); widget.reset(); }
  } catch {
    toon("mail");
    widget.reset();
  } finally {
    bezig(false);
  }
});

const gekozen = new URLSearchParams(location.search).get("dienst");
if (gekozen && [...f.elements.dienst.options].some((o) => o.value === gekozen)) f.elements.dienst.value = gekozen;
