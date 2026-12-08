import "server-only";

import { callDatabase, databaseEnabled } from "@/lib/database";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import fs from "fs";
import path from "path";

export type StudioRole = "admin" | "contributor";

export type StudioUser = {
  id: string;
  name: string;
  email: string;
  role: StudioRole;
  passwordHash: string;
  passwordVersion: number;
  createdAt: string;
};

export type StudioUserProfile = {
  id: string;
  name: string;
  email: string;
  role: StudioRole;
  createdAt: string;
};

export const ENV_ADMIN_ID = "env";

const KEY_LENGTH = 32;
const SCRYPT = { N: 16384, r: 8, p: 1 } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function usersFile() {
  const root = process.env.CMS_DATA_DIR?.trim() || path.join(process.cwd(), "data");
  return path.join(root, "studio-users.json");
}

function isRole(value: unknown): value is StudioRole {
  return value === "admin" || value === "contributor";
}

function isUser(value: unknown): value is StudioUser {
  if (!value || typeof value !== "object") return false;
  const user = value as StudioUser;
  return (
    typeof user.id === "string" &&
    user.id.length > 0 &&
    user.id !== ENV_ADMIN_ID &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    isRole(user.role) &&
    typeof user.passwordHash === "string" &&
    user.passwordHash.startsWith("scrypt:") &&
    typeof user.passwordVersion === "number" &&
    Number.isInteger(user.passwordVersion) &&
    typeof user.createdAt === "string"
  );
}

function readUsers() {
  if (databaseEnabled()) {
    const loaded = callDatabase<StudioUser[]>({ op: "users-load" });
    if (loaded) return loaded.filter(isUser);
  }
  const file = usersFile();
  if (!fs.existsSync(file)) return [] as StudioUser[];
  const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as unknown;
  if (!Array.isArray(parsed)) return [] as StudioUser[];
  return parsed.filter(isUser);
}

function writeUsers(users: StudioUser[]) {
  if (databaseEnabled()) {
    const saved = callDatabase<boolean>({ op: "users-save", users });
    if (!saved) throw new Error("The studio database could not be saved.");
    return;
  }
  const file = usersFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(users, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(temporary, file);
}

function profile(user: StudioUser): StudioUserProfile {
  return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt };
}

function adminCount(users: StudioUser[]) {
  return users.filter((user) => user.role === "admin").length;
}

export function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEY_LENGTH, SCRYPT);
  return `scrypt:${salt.toString("base64url")}:${hash.toString("base64url")}`;
}

export function verifyPassword(password: string, stored: string) {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt" || !parts[1] || !parts[2]) return false;
  const salt = Buffer.from(parts[1], "base64url");
  const expected = Buffer.from(parts[2], "base64url");
  if (salt.length === 0 || expected.length === 0) return false;
  const actual = scryptSync(password, salt, expected.length, SCRYPT);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

const dummyHash = hashPassword("studio-user-timing");

export function studioUserCount() {
  return readUsers().length;
}

export function studioHasAdmin() {
  return readUsers().some((user) => user.role === "admin");
}

export function listStudioUsers(): StudioUserProfile[] {
  return readUsers()
    .map(profile)
    .sort((left, right) => {
      if (left.role !== right.role) return left.role === "admin" ? -1 : 1;
      return left.name.localeCompare(right.name);
    });
}

export function findStudioUser(id: string) {
  return readUsers().find((user) => user.id === id) ?? null;
}

function cleanName(value: string) {
  const name = value.replace(/\s+/g, " ").trim();
  if (!name || name.length > 80) return "";
  return name;
}

function cleanEmail(value: string) {
  const email = value.trim().toLowerCase();
  if (!email || email.length > 180 || !EMAIL.test(email)) return "";
  return email;
}

function cleanPassword(value: string) {
  if (value.length < 8 || value.length > 200) return "";
  return value;
}

export function authenticateStudioUser(email: string, password: string) {
  const user = readUsers().find((item) => item.email === cleanEmail(email));
  const match = verifyPassword(password, user?.passwordHash ?? dummyHash);
  if (!user || !match) return null;
  return user;
}

export function createStudioUser(input: { name: string; email: string; role: string; password: string; confirm: string }) {
  const name = cleanName(input.name);
  const email = cleanEmail(input.email);
  const password = cleanPassword(input.password);
  if (!name) return { error: "Add a name." };
  if (!email) return { error: "Add a valid email." };
  if (!isRole(input.role)) return { error: "Choose admin or contributor." };
  if (!password) return { error: "Use at least 8 characters for the password." };
  if (input.password !== input.confirm) return { error: "Those passwords do not match." };
  const users = readUsers();
  if (users.length >= 100) return { error: "The studio already has 100 people. Remove one before adding another." };
  if (users.some((user) => user.email === email)) return { error: "That email already has a sign-in." };
  if (adminCount(users) === 0 && input.role !== "admin") return { error: "The first person needs to be an admin." };
  const user: StudioUser = {
    id: crypto.randomUUID(),
    name,
    email,
    role: input.role,
    passwordHash: hashPassword(password),
    passwordVersion: 1,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  writeUsers(users);
  return { user: profile(user) };
}

export function deleteStudioUser(id: string, actorId: string) {
  const users = readUsers();
  const user = users.find((item) => item.id === id);
  if (!user) return { error: "That person is no longer here." };
  if (user.id === actorId) return { error: "You cannot remove yourself." };
  if (user.role === "admin" && adminCount(users) <= 1) return { error: "The studio needs at least one admin." };
  writeUsers(users.filter((item) => item.id !== id));
  return { ok: true as const };
}

export function setStudioUserRole(id: string, role: string) {
  if (!isRole(role)) return { error: "Choose admin or contributor." };
  const users = readUsers();
  const user = users.find((item) => item.id === id);
  if (!user) return { error: "That person is no longer here." };
  if (user.role === "admin" && role === "contributor" && adminCount(users) <= 1) return { error: "The studio needs at least one admin." };
  user.role = role;
  writeUsers(users);
  return { user: profile(user) };
}

export function setStudioUserPassword(id: string, password: string, confirm: string) {
  const next = cleanPassword(password);
  if (!next) return { error: "Use at least 8 characters for the password." };
  if (password !== confirm) return { error: "Those passwords do not match." };
  const users = readUsers();
  const user = users.find((item) => item.id === id);
  if (!user) return { error: "That person is no longer here." };
  user.passwordHash = hashPassword(next);
  user.passwordVersion += 1;
  writeUsers(users);
  return { user };
}

export function changeStudioUserPassword(id: string, current: string, password: string, confirm: string) {
  const users = readUsers();
  const user = users.find((item) => item.id === id);
  if (!user) return { error: "That person is no longer here." };
  if (!verifyPassword(current, user.passwordHash)) return { error: "The current password did not match." };
  const next = cleanPassword(password);
  if (!next) return { error: "Use at least 8 characters for the password." };
  if (password !== confirm) return { error: "Those passwords do not match." };
  user.passwordHash = hashPassword(next);
  user.passwordVersion += 1;
  writeUsers(users);
  return { user };
}
