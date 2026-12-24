import nodemailer from "nodemailer";

/** Verstuurt de aanvraag via de eigen mailbox. Geeft alleen true als de mailserver hem aanneemt. */
export async function verstuur(a, env, maakTransport = nodemailer.createTransport) {
  const user = env.SMTP_USER || "info@123opruimen.nl";
  const naar = env.NOTIFY_EMAIL || user;
  const transport = maakTransport({
    host: "smtp.hostinger.com", port: 465, secure: true,
    auth: { user, pass: env.SMTP_PASSWORD },
    connectionTimeout: 7000, greetingTimeout: 7000, socketTimeout: 12000,
  });
  try {
    const info = await transport.sendMail({
      from: { name: "Website 123 Opruimen", address: user },
      to: naar,
      replyTo: { name: a.naam, address: a.email },
      subject: `Aanvraag ${a.dienst}${a.plaats ? ` in ${a.plaats}` : ""}: ${a.naam}`,
      text: [
        "Nieuwe aanvraag via 123opruimen.nl", "",
        `Naam: ${a.naam}`, `Telefoon: ${a.telefoon}`, `E-mail: ${a.email}`,
        `Plaats: ${a.plaats || "niet ingevuld"}`, `Soort opdracht: ${a.dienst}`, "",
        "Omschrijving:", a.omschrijving, "",
        "Beantwoord deze mail om de aanvrager direct te antwoorden.",
      ].join("\n"),
    });
    return Array.isArray(info.accepted) && info.accepted.length > 0;
  } catch (e) {
    // Alleen de technische code, nooit gegevens van de aanvrager.
    console.error("aanvraag.mail.mislukt", { code: typeof e?.code === "string" ? e.code : "onbekend" });
    return false;
  } finally {
    transport.close?.();
  }
}
