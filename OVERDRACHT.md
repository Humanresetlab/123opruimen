# Overdracht, 24 december 2026

## Stand
De site draait op Vercel, project `123opruimen`, en rolt uit vanaf `main`.

## Besluiten van Paul (24 december 2026)
- Informatieve site zonder producten; Mollie-vermeldingen vervallen.
- Geen Resend. Een link naar een eenvoudig formulier met captcha, afgeleverd in info@123opruimen.nl.
- Aanvraag vóór 12:00: dezelfde dag antwoord.
- De huidige site blijft staan tot de nieuwe live is. Daarna mag de oude direct worden opgeruimd.
- Akkoord op de proefversie: de tekeningen blijven, foto's zijn niet nodig, bedrijfsgegevens komen niet op de site. Opdracht om de site definitief online te zetten en de oude te verwijderen.
- Eerder besproken beelden: verhuizers met bakwagen en een vriendelijke medewerker bij contact. Nieuw logo "123 Opruimen", ook op de bakwagen.

## Aannames, door Paul te corrigeren
- Opslag staat als zevende dienst op de site.
- De belofte geldt "op werkdagen".

## Hoe het formulier werkt
1. `GET /api/aanvraag` geeft een captcha-opgave (ALTCHA, zelf gehost, zonder cookies).
2. `POST /api/aanvraag` controleert herkomst, velden, toestemming, verborgen veld en captcha.
3. De server verstuurt de mail via `smtp.hostinger.com:465` vanaf de eigen mailbox, met de bezoeker als antwoordadres.
4. Pas als de mailserver de mail aanneemt, ziet de bezoeker een bevestiging.

Zonder instellingen draait een preview in testmodus. Productie zonder instellingen weigert aanvragen en toont telefoon en WhatsApp.

## Open
- `SMTP_PASSWORD` en `CAPTCHA_SECRET` (lange willekeurige tekst): Paul zet deze zelf in Vercel, alleen voor Production. Daarna is een nieuwe uitrol nodig. Tot dan toont `/aanvraag` WhatsApp en telefoon in plaats van het formulier.
- Echte verzending testen met verzonnen gegevens.
- Bewaartermijn: de privacypagina noemt nog geen vast aantal maanden.

## Bekende beperkingen
- De teller van aanvragen per bezoeker (10 per 10 minuten) en de blokkade op hergebruik van een captcha gelden per serverinstantie. Een harde grens vraagt een betaalde firewallregel van Vercel.
- 123opruimen.nl heeft geen SPF- of DMARC-record.

## Terugdraaien
Herstel in Vercel de vorige deployment, of draai de mergecommit terug. De oude statische site staat in Git op commit `52d3aa3985517e5a8cfa29ab0abc21d4bc7d7b6b`.
