require("dotenv").config();
const db = require("../src/db");

const count = db.prepare("SELECT COUNT(*) as c FROM bookings").get().c;
if (count > 0) {
  console.log("Seed overgeslagen: er staan al boekingen in de database.");
  process.exit(0);
}

const insert = db.prepare(`
  INSERT INTO bookings (
    id, date, time, group_name, contact, email, phone, participants, package_id,
    package_name, location, status, payment, total, notes,
    confirmation_sent_at, reminder_sent_at, thank_you_sent_at, created_at
  )
  VALUES (
    @id, @date, @time, @groupName, @contact, @email, @phone, @participants, @packageId,
    @packageName, @location, @status, @payment, @total, @notes,
    @confirmationSentAt, @reminderSentAt, @thankYouSentAt, @createdAt
  )
`);

[
  {
    id: "DA-2026-DEMO1",
    date: "2026-05-03",
    time: "14:00",
    groupName: "Vrijgezellenfeest Tom",
    contact: "Sanne Peeters",
    email: "sanne@email.nl",
    phone: "06 12345678",
    participants: 16,
    packageId: "standaard-battle",
    packageName: "Standaard Battle · 1,5 uur",
    location: "'t Oude Wandelpad, Valkenswaard",
    status: "Bevestigd",
    payment: "Aanbetaling betaald",
    total: 400,
    notes: "Graag teamindeling vooraf klaarzetten.",
    confirmationSentAt: new Date().toISOString(),
    reminderSentAt: null,
    thankYouSentAt: null,
    createdAt: new Date().toISOString()
  },
  {
    id: "DA-2026-DEMO2",
    date: "2026-05-04",
    time: "11:30",
    groupName: "Teamuitje VDL",
    contact: "Mark Janssen",
    email: "mark@bedrijf.nl",
    phone: "040 555 1234",
    participants: 24,
    packageId: "corporate-combat",
    packageName: "Corporate Combat · maatwerk",
    location: "'t Oude Wandelpad, Valkenswaard",
    status: "Aanvraag",
    payment: "Nog niet betaald",
    total: 936,
    notes: "Offerte gewenst met lunch via restaurant.",
    confirmationSentAt: null,
    reminderSentAt: null,
    thankYouSentAt: null,
    createdAt: new Date().toISOString()
  }
].forEach((b) => insert.run(b));

console.log("Demo boekingen toegevoegd.");
