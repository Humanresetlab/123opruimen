# Overdracht, 24 december 2026

## Stand
De nieuwe site staat op branch `feat/nieuwe-site` als proefversie. De huidige site op Hostinger is niet aangeraakt.

## Besluiten van Paul (24 december 2026)
- Informatieve site zonder producten; Mollie-vermeldingen vervallen.
- Geen Resend. Een link naar een eenvoudig formulier met captcha, afgeleverd in info@123opruimen.nl.
- Aanvraag vóór 12:00: dezelfde dag antwoord.
- De huidige site blijft staan tot de nieuwe live is. Daarna mag de oude direct worden opgeruimd.
- Professionele beelden: verhuizers met bakwagen en een vriendelijke medewerker bij contact. Nieuw logo "123 Opruimen", ook op de bakwagen.

## Aannames, door Paul te corrigeren
- Opslag staat als zevende dienst op de site.
- De belofte geldt "op werkdagen".

## Hoe het formulier werkt
1. `GET /api/aanvraag` geeft een captcha-opgave (ALTCHA, zelf gehost, zonder cookies).
2. `POST /api/aanvraag` controleert herkomst, velden, toestemming, verborgen veld en captcha.
3. De server verstuurt de mail via `smtp.hostinger.com:465` vanaf de eigen mailbox, met de bezoeker als antwoordadres.
4. Pas als de mailserver de mail aanneemt, ziet de bezoeker een bevestiging.

Zonder instellingen draait een preview in testmodus. Productie zonder instellingen weigert aanvragen en toont telefoon en WhatsApp.

## Open vóór livegang
- Bedrijfsnaam, adres, KvK, btw en bewaartermijn: staan geel gemarkeerd in de voettekst en op `/privacy`.
- `SMTP_PASSWORD` en `CAPTCHA_SECRET` (lange willekeurige tekst): Paul zet deze zelf in Vercel.
- Echte verzending testen met verzonnen gegevens.
- Foto's in plaats van de getekende proefbeelden, zie `docs/BEELDOPDRACHT.md`.
- Onafhankelijke review door GPT.

## Bekende beperkingen
- De teller van aanvragen per bezoeker (10 per 10 minuten) en de blokkade op hergebruik van een captcha gelden per serverinstantie. Een harde grens vraagt een betaalde firewallregel van Vercel.
- 123opruimen.nl heeft geen SPF- of DMARC-record.

## Terugdraaien
Voor de merge: pull request sluiten. Na de merge: de mergecommit terugdraaien, of in Vercel de vorige deployment herstellen. Zolang het domein niet is omgezet, merkt de bezoeker er niets van.
