const { v4: uuid } = require("uuid");

function makeBookingId() {
  const year = new Date().getFullYear();
  return `DA-${year}-${uuid().slice(0, 6).toUpperCase()}`;
}

function calculateTotal(participants, minPeople, price) {
  return Math.round(Math.max(Number(participants), Number(minPeople)) * Number(price));
}

function getBookingDateTime(booking) {
  return new Date(`${booking.date}T${booking.time}:00`);
}

function hoursUntil(date) {
  return (date.getTime() - Date.now()) / 1000 / 60 / 60;
}

function hoursSinceEnd(booking, durationHours = 1.5) {
  const start = getBookingDateTime(booking);
  const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000);
  return (Date.now() - end.getTime()) / 1000 / 60 / 60;
}

module.exports = { makeBookingId, calculateTotal, getBookingDateTime, hoursUntil, hoursSinceEnd };
