import fs from 'node:fs';
import path from 'node:path';
import type { AppStoreData } from '../shared/types.js';
import {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_THEME_SETTINGS,
  INITIAL_SERVICES,
  INITIAL_TEMPLATES,
} from './seedData.js';

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function createInitialStore(): AppStoreData {
  const now = new Date().toISOString();
  return {
    publishedSettings: { ...DEFAULT_SITE_SETTINGS },
    draftSettings: { ...DEFAULT_SITE_SETTINGS },
    publishedTheme: { ...DEFAULT_THEME_SETTINGS },
    draftTheme: { ...DEFAULT_THEME_SETTINGS },
    templates: INITIAL_TEMPLATES.map((t) => ({ ...t, preview: { ...t.preview, functions: t.preview.functions.map((f) => ({ ...f })) } })),
    services: INITIAL_SERVICES.map((s) => ({ ...s })),
    orders: [],
    media: [],
    adminCredential: null,
    orderSequence: 1001,
    lastPublishedAt: now,
  };
}

let cachedStore: AppStoreData | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function loadStoreFromDisk(): AppStoreData {
  ensureDirs();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    persistSync(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<AppStoreData>;
    const initial = createInitialStore();
    return {
      publishedSettings: { ...initial.publishedSettings, ...(parsed.publishedSettings || {}) },
      draftSettings: { ...initial.draftSettings, ...(parsed.draftSettings || {}) },
      publishedTheme: { ...initial.publishedTheme, ...(parsed.publishedTheme || {}) },
      draftTheme: { ...initial.draftTheme, ...(parsed.draftTheme || {}) },
      templates: Array.isArray(parsed.templates) && parsed.templates.length > 0 ? parsed.templates : initial.templates,
      services: Array.isArray(parsed.services) ? parsed.services : initial.services,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      media: Array.isArray(parsed.media) ? parsed.media : [],
      adminCredential: parsed.adminCredential ?? null,
      orderSequence: typeof parsed.orderSequence === 'number' ? parsed.orderSequence : 1001,
      lastPublishedAt: typeof parsed.lastPublishedAt === 'string' ? parsed.lastPublishedAt : initial.lastPublishedAt,
    };
  } catch {
    const fallback = createInitialStore();
    persistSync(fallback);
    return fallback;
  }
}

function persistSync(data: AppStoreData): void {
  ensureDirs();
  const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function getStore(): AppStoreData {
  if (!cachedStore) {
    cachedStore = loadStoreFromDisk();
  }
  return cachedStore;
}

export async function mutateStore<T>(fn: (store: AppStoreData) => T | Promise<T>): Promise<T> {
  let result!: T;
  let error: unknown;
  const task = writeQueue.then(async () => {
    try {
      const store = getStore();
      result = await fn(store);
      persistSync(store);
    } catch (err) {
      error = err;
    }
  });
  writeQueue = task;
  await task;
  if (error !== undefined) {
    throw error;
  }
  return result;
}
