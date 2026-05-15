import fs from "fs";
import path from "path";
import crypto from "crypto";
import { SchoolConfig } from "@/types";

function generateId(): string {
  return crypto.randomUUID();
}

const CONFIG_PATH = process.env.CONFIG_PATH || "./data/config.json";

interface ConfigStore {
  schools: Record<string, SchoolConfig>;
}

function ensureDataDir(): void {
  const dir = path.dirname(CONFIG_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadStore(): ConfigStore {
  ensureDataDir();
  if (fs.existsSync(CONFIG_PATH)) {
    try {
      const raw = fs.readFileSync(CONFIG_PATH, "utf-8");
      const data = JSON.parse(raw);
      return {
        schools: data.schools,
      };
    } catch (error) {
      console.error("Failed to load config store:", error);
    }
  }
  return { schools: {} };
}

function saveStore(store: ConfigStore): void {
  ensureDataDir();
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(store, null, 2));
}

let cachedStore = loadStore();

export function createSchool(config: Omit<SchoolConfig, "id" | "createdAt" | "updatedAt">): string {
  const id = generateId();

  // Check if domain already exists
  const existing = Object.values(cachedStore.schools).find(
    (s) => s.domain === config.domain
  );
  if (existing) {
    throw new Error("Domain already exists");
  }

  const now = new Date();
  const schoolConfig: SchoolConfig = {
    ...config,
    id,
    createdAt: now,
    updatedAt: now,
  };

  cachedStore.schools[id] = schoolConfig;
  saveStore(cachedStore);

  return id;
}

export function getSchoolByDomain(domain: string): SchoolConfig | null {
  const school = Object.values(cachedStore.schools).find(
    (s) => s.domain === domain
  );
  return school || null;
}

export function getSchoolById(id: string): SchoolConfig | null {
  return cachedStore.schools[id] || null;
}

export function updateSchool(
  id: string,
  updates: Partial<Omit<SchoolConfig, "id" | "createdAt">>
): boolean {
  const school = cachedStore.schools[id];
  if (!school) return false;

  const updated = { ...school, ...updates, updatedAt: new Date() };
  cachedStore.schools[id] = updated;
  saveStore(cachedStore);
  return true;
}

export function deleteSchool(id: string): boolean {
  if (!cachedStore.schools[id]) return false;
  delete cachedStore.schools[id];
  saveStore(cachedStore);
  return true;
}

export function listSchools(): SchoolConfig[] {
  return Object.values(cachedStore.schools).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
