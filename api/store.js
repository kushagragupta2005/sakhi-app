import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.SAKHI_DB_PATH || path.join(__dirname, "..", "data", "sakhi-db.json");

const DEFAULT_CONTACTS = [
  {
    id: 1,
    name: "Kushagra",
    relation: "Emergency Contact",
    phone: process.env.EMERGENCY_CONTACT_1_PHONE || process.env.TWILIO_TO_NUMBER || "",
    active: true,
  },
  {
    id: 2,
    name: "Divya S",
    relation: "Best Friend",
    phone: process.env.EMERGENCY_CONTACT_2_PHONE || "",
    active: true,
  },
  {
    id: 3,
    name: "Rajan Uncle",
    relation: "Family",
    phone: process.env.EMERGENCY_CONTACT_3_PHONE || "",
    active: true,
  },
];

const DEFAULT_ROUTINES = [
  { id: 1, from: "Home", to: "AB3 Classes", time: "8:45 AM", days: "Mon-Fri", freq: "Daily" },
  { id: 2, from: "AB3 Classes", to: "Home", time: "8:30 PM", days: "Mon-Fri", freq: "Daily" },
  { id: 3, from: "Home", to: "Main Gate", time: "6:00 PM", days: "Sat", freq: "Weekly" },
];

function newStore() {
  return {
    version: 1,
    contacts: DEFAULT_CONTACTS,
    routines: DEFAULT_ROUTINES,
    checkIns: [],
    sosEvents: [],
    riskHistory: [],
    updatedAt: new Date().toISOString(),
  };
}

function maskPhone(phone = "") {
  if (!phone) return "";
  const last = phone.slice(-4);
  return `${"*".repeat(Math.max(0, phone.length - 4))}${last}`;
}

async function ensureStore() {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });

  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(newStore(), null, 2));
  }
}

export async function readStore() {
  await ensureStore();
  const raw = await fs.readFile(DB_PATH, "utf8");
  const stored = { ...newStore(), ...JSON.parse(raw) };

  return {
    ...stored,
    contacts: stored.contacts.map((contact, index) => ({
      ...DEFAULT_CONTACTS[index],
      ...contact,
      phone: contact.phone || DEFAULT_CONTACTS[index]?.phone || "",
    })),
  };
}

export async function writeStore(nextStore) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const payload = {
    ...nextStore,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(DB_PATH, JSON.stringify(payload, null, 2));
  return payload;
}

export function publicContact(contact) {
  const { phone, ...safeContact } = contact;
  return {
    ...safeContact,
    phoneMasked: maskPhone(phone),
    hasPhone: Boolean(phone),
  };
}

export async function getPublicState() {
  const store = await readStore();
  return {
    ...store,
    contacts: store.contacts.map(publicContact),
  };
}

export async function getAlertContacts() {
  const store = await readStore();
  return store.contacts.filter((contact) => contact.active && contact.phone);
}

export async function saveCheckIn(payload) {
  const store = await readStore();
  const checkIn = {
    id: Date.now(),
    status: payload.status,
    message: payload.message || "",
    reply: payload.reply || "",
    riskLevel: payload.riskLevel ?? null,
    location: payload.location || null,
    createdAt: new Date().toISOString(),
  };

  const next = {
    ...store,
    checkIns: [checkIn, ...store.checkIns].slice(0, 100),
  };

  await writeStore(next);
  return checkIn;
}

export async function saveRiskSnapshot(payload) {
  const store = await readStore();
  const snapshot = {
    id: Date.now(),
    probability: payload.probability,
    level: payload.level,
    metrics: payload.metrics || {},
    createdAt: new Date().toISOString(),
  };

  const next = {
    ...store,
    riskHistory: [snapshot, ...store.riskHistory].slice(0, 200),
  };

  await writeStore(next);
  return snapshot;
}

export async function saveSosEvent(payload) {
  const store = await readStore();
  const event = {
    id: Date.now(),
    status: payload.status,
    message: payload.message || "",
    location: payload.location || null,
    riskLevel: payload.riskLevel ?? null,
    contacts: payload.contacts || [],
    provider: payload.provider || "twilio",
    createdAt: new Date().toISOString(),
  };

  const next = {
    ...store,
    sosEvents: [event, ...store.sosEvents].slice(0, 100),
  };

  await writeStore(next);
  return event;
}

export { DB_PATH, maskPhone };
