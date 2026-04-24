function renderTemplate(template, booking) {
  return template
    .replaceAll("{{id}}", booking.id || "")
    .replaceAll("{{contact}}", booking.contact || "")
    .replaceAll("{{date}}", booking.date || "")
    .replaceAll("{{time}}", booking.time || "")
    .replaceAll("{{package}}", booking.packageName || booking.package || "")
    .replaceAll("{{location}}", booking.location || "")
    .replaceAll("{{participants}}", String(booking.participants || ""))
    .replaceAll("{{total}}", String(booking.total || ""));
}

const templates = {
  confirmation: {
    subject: "Bevestiging Dommel Adventure Lasergame – {{date}} om {{time}}",
    text: `Beste {{contact}},

Je aanvraag voor Dommel Adventure Lasergame is ontvangen.

Boekingsnummer: {{id}}
Battle: {{package}}
Datum: {{date}}
Tijd: {{time}}
Locatie: {{location}}
Aantal strijders: {{participants}}
Totaal indicatie: €{{total}}

We zetten jullie battle klaar en nemen contact op wanneer er nog iets ontbreekt.

Praktisch:
- Kom 10 minuten voor de start aanwezig
- Trek outdoor schoenen aan
- De exacte route en briefing ontvang je vooraf

Schiet. Scoor. Domineer.

Team Dommel Adventure`
  },
  reminder: {
    subject: "Morgen is jullie battle bij Dommel Adventure",
    text: `Beste {{contact}},

Morgen gaan jullie het bos in voor {{package}}.

Starttijd: {{time}}
Locatie: {{location}}
Aantal personen: {{participants}}

Kom 10 minuten eerder voor de briefing. Outdoor schoenen aanbevolen.

Tot morgen!

Team Dommel Adventure`
  },
  thankyou: {
    subject: "Bedankt voor jullie battle – hoe was het?",
    text: `Beste {{contact}},

Bedankt dat jullie bij Dommel Adventure zijn komen lasergamen. We hopen dat jullie battle net zo goed voelde als de score.

Wil je ons helpen met een korte review? Daarmee help je andere groepen kiezen.

Graag tot een volgende missie.

Team Dommel Adventure`
  }
};

function adminText(booking) {
  return `Nieuwe boeking ontvangen.

Groep: ${booking.groupName}
Contact: ${booking.contact}
E-mail: ${booking.email}
Telefoon: ${booking.phone}
Datum: ${booking.date}
Tijd: ${booking.time}
Aantal: ${booking.participants}
Arrangement: ${booking.packageName}
Locatie: ${booking.location}
Totaal: €${booking.total}
Notitie: ${booking.notes || "-"}`;
}

module.exports = { templates, renderTemplate, adminText };
