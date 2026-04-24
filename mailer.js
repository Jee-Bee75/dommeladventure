const nodemailer = require("nodemailer");
const { templates, renderTemplate, adminText } = require("./templates");

function mailEnabled() {
  return String(process.env.MAIL_ENABLED).toLowerCase() === "true";
}

function getTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined
  });
}

async function sendMail({ to, subject, text }) {
  if (!mailEnabled()) {
    console.log("\\n--- MAIL PREVIEW, niet verzonden ---");
    console.log("To:", to);
    console.log("Subject:", subject);
    console.log(text);
    console.log("--- EINDE MAIL PREVIEW ---\\n");
    return { skipped: true };
  }

  return getTransport().sendMail({
    from: process.env.MAIL_FROM || "Dommel Adventure <no-reply@example.com>",
    to,
    subject,
    text
  });
}

async function sendBookingConfirmation(booking) {
  return sendMail({
    to: booking.email,
    subject: renderTemplate(templates.confirmation.subject, booking),
    text: renderTemplate(templates.confirmation.text, booking)
  });
}

async function sendReminder(booking) {
  return sendMail({
    to: booking.email,
    subject: renderTemplate(templates.reminder.subject, booking),
    text: renderTemplate(templates.reminder.text, booking)
  });
}

async function sendThankYou(booking) {
  return sendMail({
    to: booking.email,
    subject: renderTemplate(templates.thankyou.subject, booking),
    text: renderTemplate(templates.thankyou.text, booking)
  });
}

async function sendAdminNotification(booking) {
  if (!process.env.ADMIN_EMAIL) return;
  return sendMail({
    to: process.env.ADMIN_EMAIL,
    subject: `Nieuwe lasergame aanvraag: ${booking.groupName}`,
    text: adminText(booking)
  });
}

module.exports = { sendBookingConfirmation, sendReminder, sendThankYou, sendAdminNotification };
