# 123 Opruimen

Website van **123opruimen.nl**: opruimen, opslag, ontruimingen en kleine verhuizingen. HTML, CSS en JavaScript zonder framework, met één serverroute voor het aanvraagformulier.

| Map | Inhoud |
|---|---|
| `public/` | Alles wat bezoekers kunnen openen |
| `api/aanvraag.js` | Serverroute van het formulier |
| `lib/` | Controle van velden, captcha en mail |
| `scripts/` | Lokale testserver en de maker van logo en proefbeelden |
| `tests/` | Automatische tests |
| `docs/` | Beeldopdracht |

## Lokaal draaien

```bash
npm ci
npm test
npm run dev   # http://localhost:3000
```

Zonder instellingen draait het formulier in testmodus en verstuurt het niets.

## Instellingen in Vercel

Alleen namen, nooit waarden in Git: `SMTP_PASSWORD` en `CAPTCHA_SECRET` (beide nodig), `SMTP_USER` en `NOTIFY_EMAIL` (niet verplicht, standaard info@123opruimen.nl).

Zie [OVERDRACHT.md](OVERDRACHT.md) voor de stand van zaken en [AGENTS.md](AGENTS.md) voor de werkafspraken.
