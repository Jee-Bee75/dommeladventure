const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const dataDir = path.join(__dirname, "..", "data");
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, "bookings.sqlite"));
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  min_people INTEGER NOT NULL,
  tag TEXT,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  group_name TEXT NOT NULL,
  contact TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  participants INTEGER NOT NULL,
  package_id TEXT NOT NULL,
  package_name TEXT NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL,
  payment TEXT NOT NULL,
  total REAL NOT NULL,
  notes TEXT,
  confirmation_sent_at TEXT,
  reminder_sent_at TEXT,
  thank_you_sent_at TEXT,
  created_at TEXT NOT NULL
);
`);

const count = db.prepare("SELECT COUNT(*) as c FROM packages").get().c;
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO packages (id, name, price, min_people, tag, sort_order)
    VALUES (@id, @name, @price, @minPeople, @tag, @sortOrder)
  `);

  [
    { id: "mini-battle", name: "Mini Battle · kinderfeestje", price: 13, minPeople: 10, tag: "1 uur · vanaf 7 jaar", sortOrder: 1 },
    { id: "party-battle", name: "Party Battle · kinderfeestje", price: 18, minPeople: 10, tag: "1,5 uur · meest gekozen", sortOrder: 2 },
    { id: "starter-battle", name: "Starter Battle · groep", price: 17.5, minPeople: 10, tag: "1 uur · groep", sortOrder: 3 },
    { id: "standaard-battle", name: "Standaard Battle · 1,5 uur", price: 25, minPeople: 10, tag: "populairst", sortOrder: 4 },
    { id: "ultimate-battle", name: "Ultimate Battle · 2 uur", price: 30, minPeople: 10, tag: "maximale ervaring", sortOrder: 5 },
    { id: "corporate-combat", name: "Corporate Combat · maatwerk", price: 39, minPeople: 15, tag: "bedrijven", sortOrder: 6 }
  ].forEach((p) => insert.run(p));
}

module.exports = db;
