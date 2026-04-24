require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const cron = require("node-cron");

const db = require("./src/db");
const {
  sendBookingConfirmation,
  sendReminder,
  sendThankYou,
  sendAdminNotification
} = require("./src/mailer");
const {
  getBookingDateTime,
  hoursUntil,
  hoursSinceEnd,
  makeBookingId,
  calculateTotal
} = require("./src/utils");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function requireAdmin(req, res, next) {
  const token = req.query.token || req.headers["x-admin-token"];
  if (token !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ error: "Geen toegang. Gebruik admin token." });
  }
  next();
}

function rowToBooking(row) {
  return {
    id: row.id,
    date: row.date,
    time: row.time,
    groupName: row.group_name,
    contact: row.contact,
    email: row.email,
    phone: row.phone,
    participants: row.participants,
    packageId: row.package_id,
    packageName: row.package_name,
    location: row.location,
    status: row.status,
    payment: row.payment,
    total: row.total,
    notes: row.notes,
    confirmationSentAt: row.confirmation_sent_at,
    reminderSentAt: row.reminder_sent_at,
    thankYouSentAt: row.thank_you_sent_at,
    createdAt: row.created_at
  };
}

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/packages", (req, res) => {
  const packages = db.prepare("SELECT * FROM packages ORDER BY sort_order ASC").all();
  res.json(packages);
});

app.post("/api/bookings", async (req, res) => {
  try {
    const body = req.body || {};
    const required = ["date", "time", "groupName", "contact", "email", "participants", "packageId", "location"];
    for (const field of required) {
      if (!body[field]) return res.status(400).json({ error: `Veld ontbreekt: ${field}` });
    }

    const pkg = db.prepare("SELECT * FROM packages WHERE id = ?").get(body.packageId);
    if (!pkg) return res.status(400).json({ error: "Onbekend arrangement." });

    const participants = Number(body.participants);
    if (!Number.isFinite(participants) || participants < 1) {
      return res.status(400).json({ error: "Aantal personen is ongeldig." });
    }

    const booking = {
      id: makeBookingId(),
      date: body.date,
      time: body.time,
      groupName: String(body.groupName).trim(),
      contact: String(body.contact).trim(),
      email: String(body.email).trim(),
      phone: String(body.phone || "").trim(),
      participants,
      packageId: pkg.id,
      packageName: pkg.name,
      location: String(body.location).trim(),
      status: "Aanvraag",
      payment: "Nog niet betaald",
      total: calculateTotal(participants, pkg.min_people, pkg.price),
      notes: String(body.notes || "").trim(),
      confirmationSentAt: null,
      reminderSentAt: null,
      thankYouSentAt: null,
      createdAt: new Date().toISOString()
    };

    db.prepare(`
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
    `).run(booking);

    await sendBookingConfirmation(booking);
    await sendAdminNotification(booking);

    db.prepare("UPDATE bookings SET confirmation_sent_at = ? WHERE id = ?")
      .run(new Date().toISOString(), booking.id);

    res.status(201).json({ ok: true, booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Boeking kon niet worden opgeslagen." });
  }
});

app.get("/api/admin/bookings", requireAdmin, (req, res) => {
  const rows = db.prepare("SELECT * FROM bookings ORDER BY date ASC, time ASC").all();
  res.json(rows.map(rowToBooking));
});

app.get("/api/admin/stats", requireAdmin, (req, res) => {
  const rows = db.prepare("SELECT * FROM bookings").all().map(rowToBooking);
  const stats = {
    totalBookings: rows.length,
    confirmed: rows.filter(b => b.status === "Bevestigd").length,
    requests: rows.filter(b => b.status === "Aanvraag").length,
    cancelled: rows.filter(b => b.status === "Geannuleerd").length,
    participants: rows.reduce((sum, b) => sum + Number(b.participants), 0),
    revenue: rows.reduce((sum, b) => sum + Number(b.total), 0),
    openPayments: rows.filter(b => b.payment !== "Betaald").length
  };
  res.json(stats);
});

app.patch("/api/admin/bookings/:id", requireAdmin, (req, res) => {
  const { status, payment, notes } = req.body || {};
  const booking = db.prepare("SELECT * FROM bookings WHERE id = ?").get(req.params.id);
  if (!booking) return res.status(404).json({ error: "Boeking niet gevonden." });

  db.prepare(`
    UPDATE bookings
    SET status = COALESCE(?, status),
        payment = COALESCE(?, payment),
        notes = COALESCE(?, notes)
    WHERE id = ?
  `).run(status || null, payment || null, notes ?? null, req.params.id);

  res.json({ ok: true });
});

app.delete("/api/admin/bookings/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM bookings WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

app.post("/api/admin/bookings/:id/send/:type", requireAdmin, async (req, res) => {
  const row = db.prepare("SELECT * FROM bookings WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Boeking niet gevonden." });
  const booking = rowToBooking(row);

  if (req.params.type === "confirmation") {
    await sendBookingConfirmation(booking);
    db.prepare("UPDATE bookings SET confirmation_sent_at = ? WHERE id = ?").run(new Date().toISOString(), booking.id);
  } else if (req.params.type === "reminder") {
    await sendReminder(booking);
    db.prepare("UPDATE bookings SET reminder_sent_at = ? WHERE id = ?").run(new Date().toISOString(), booking.id);
  } else if (req.params.type === "thankyou") {
    await sendThankYou(booking);
    db.prepare("UPDATE bookings SET thank_you_sent_at = ? WHERE id = ?").run(new Date().toISOString(), booking.id);
  } else {
    return res.status(400).json({ error: "Onbekend mailtype." });
  }

  res.json({ ok: true });
});

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

async function runMailAutomation() {
  const reminderHours = Number(process.env.REMINDER_HOURS_BEFORE || 24);
  const thankYouHours = Number(process.env.THANKYOU_HOURS_AFTER || 2);
  const rows = db.prepare("SELECT * FROM bookings WHERE status IN ('Aanvraag','Bevestigd')").all().map(rowToBooking);

  for (const booking of rows) {
    try {
      const hUntil = hoursUntil(getBookingDateTime(booking));
      if (!booking.reminderSentAt && hUntil <= reminderHours && hUntil > 0) {
        await sendReminder(booking);
        db.prepare("UPDATE bookings SET reminder_sent_at = ? WHERE id = ?").run(new Date().toISOString(), booking.id);
      }

      const hAfter = hoursSinceEnd(booking, 1.5);
      if (!booking.thankYouSentAt && hAfter >= thankYouHours) {
        await sendThankYou(booking);
        db.prepare("UPDATE bookings SET thank_you_sent_at = ? WHERE id = ?").run(new Date().toISOString(), booking.id);
      }
    } catch (error) {
      console.error("Mail automation error:", booking.id, error.message);
    }
  }
}

cron.schedule("*/15 * * * *", runMailAutomation);

app.listen(PORT, () => {
  console.log(`Dommel Adventure Next Level draait op http://localhost:${PORT}`);
  console.log(`Admin: http://localhost:${PORT}/admin?token=${process.env.ADMIN_TOKEN}`);
});
