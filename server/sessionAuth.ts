import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PARTICIPANT_COOKIE_NAME = 'ss_participant_session';
export const DEFAULT_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Ephemeral server-only secret per process if env var is not configured
const DEFAULT_RUNTIME_SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

export interface SessionCookiePayload {
  sid: string;
  pk: string; // participantKey (64-hex)
  eid: string; // eventId
  th: string; // tokenHash (64-hex)
  exp: number; // epoch ms
}

export interface ServerSessionRecord {
  sid: string;
  pk: string;
  eid: string;
  th: string;
  createdAt: number;
  lastSeenAt: number;
  expiresAt: number;
  revoked: boolean;
}

export type FirestoreDocLookup = (
  collectionName: string,
  docId: string
) => Promise<Record<string, unknown> | null>;

interface FirebaseAppletConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId?: string;
}

let cachedFirebaseConfig: FirebaseAppletConfig | null = null;

function loadFirebaseAppletConfig(): FirebaseAppletConfig | null {
  if (cachedFirebaseConfig) return cachedFirebaseConfig;
  const candidates = [
    path.resolve(__dirname, '..', 'firebase-applet-config.json'),
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
  ];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const parsed = JSON.parse(fs.readFileSync(candidate, 'utf8')) as FirebaseAppletConfig;
        if (parsed.projectId && parsed.apiKey) {
          cachedFirebaseConfig = parsed;
          return parsed;
        }
      }
    } catch {
      // ignore invalid path and continue
    }
  }
  return null;
}

function decodeFirestoreRestValue(value: unknown): unknown {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  if ('nullValue' in v) return null;
  if ('stringValue' in v) return String(v.stringValue ?? '');
  if ('booleanValue' in v) return Boolean(v.booleanValue);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('timestampValue' in v) return String(v.timestampValue ?? '');
  if ('arrayValue' in v) {
    const arr = (v.arrayValue as { values?: unknown[] } | undefined)?.values;
    return Array.isArray(arr) ? arr.map(decodeFirestoreRestValue) : [];
  }
  if ('mapValue' in v) {
    const fields = (v.mapValue as { fields?: Record<string, unknown> } | undefined)?.fields;
    return decodeFirestoreRestFields(fields);
  }
  return null;
}

export function decodeFirestoreRestFields(
  fields?: Record<string, unknown>
): Record<string, unknown> {
  if (!fields || typeof fields !== 'object') return {};
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    result[k] = decodeFirestoreRestValue(v);
  }
  return result;
}

export const defaultLookupFirestoreDoc: FirestoreDocLookup = async (collectionName, docId) => {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(collectionName) || !/^[a-zA-Z0-9_-]{1,128}$/.test(docId)) {
    return null;
  }
  const cfg = loadFirebaseAppletConfig();
  if (!cfg) {
    throw new Error('Firebase configuration file is unavailable.');
  }
  const dbId = cfg.firestoreDatabaseId || '(default)';
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    cfg.projectId
  )}/databases/${encodeURIComponent(dbId)}/documents/${encodeURIComponent(
    collectionName
  )}/${encodeURIComponent(docId)}?key=${encodeURIComponent(cfg.apiKey)}`;

  const res = await fetch(url, { method: 'GET' });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Firestore REST lookup failed with status ${res.status}`);
  }
  const json = (await res.json()) as { fields?: Record<string, unknown> };
  return decodeFirestoreRestFields(json.fields);
};

export function hashInvitationToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken.trim().toLowerCase()).digest('hex');
}

export function getEffectiveSessionSecret(override?: string): string {
  return override || DEFAULT_RUNTIME_SESSION_SECRET;
}

export function signSessionCookieValue(
  payload: SessionCookiePayload,
  secret = DEFAULT_RUNTIME_SESSION_SECRET
): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('hex');
  return `${encoded}.${sig}`;
}

export function verifySessionCookieValue(
  rawCookieValue: string,
  secret = DEFAULT_RUNTIME_SESSION_SECRET,
  nowMs = Date.now()
): SessionCookiePayload | null {
  if (!rawCookieValue || typeof rawCookieValue !== 'string') return null;
  const parts = rawCookieValue.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedHex] = parts;
  if (!encoded || !/^[a-f0-9]{64}$/.test(providedHex)) return null;

  const expectedHex = crypto.createHmac('sha256', secret).update(encoded).digest('hex');
  const providedBuf = Buffer.from(providedHex, 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionCookiePayload;
    if (
      !parsed ||
      typeof parsed.sid !== 'string' ||
      !/^[a-f0-9]{32}$/.test(parsed.sid) ||
      typeof parsed.pk !== 'string' ||
      !/^[a-f0-9]{64}$/.test(parsed.pk) ||
      typeof parsed.eid !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(parsed.eid) ||
      typeof parsed.th !== 'string' ||
      !/^[a-f0-9]{64}$/.test(parsed.th) ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= nowMs
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookieHeader(cookieHeader?: string): Record<string, string> {
  const map: Record<string, string> = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return map;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      try {
        map[key] = decodeURIComponent(val);
      } catch {
        map[key] = val;
      }
    }
  }
  return map;
}

export function buildParticipantSessionCookie(value: string, maxAgeSec: number): string {
  const safeMaxAge = Math.max(0, Math.floor(maxAgeSec));
  return `${PARTICIPANT_COOKIE_NAME}=${encodeURIComponent(
    value
  )}; Path=/; Max-Age=${safeMaxAge}; HttpOnly; Secure; SameSite=None; Partitioned`;
}

export function buildClearParticipantSessionCookie(): string {
  return `${PARTICIPANT_COOKIE_NAME}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=None; Partitioned`;
}

export function isCsrfRequestValid(req: express.Request): boolean {
  const customHeader = req.headers['x-requested-with'];
  if (typeof customHeader === 'string' && customHeader === 'SecretSantaApp') {
    return true;
  }
  const originHeader = req.headers.origin;
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
  if (typeof originHeader === 'string' && typeof hostHeader === 'string') {
    try {
      const originHost = new URL(originHeader).host;
      const targetHost = Array.isArray(hostHeader)
        ? hostHeader[0]
        : hostHeader.split(',')[0].trim();
      if (originHost && targetHost && originHost === targetHost) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

export function parseTimestampMs(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (raw instanceof Date) return raw.getTime();
  if (typeof raw === 'string' && raw.length > 0) {
    const t = Date.parse(raw);
    if (!Number.isNaN(t)) return t;
  }
  return 0;
}

export function sanitizeParticipantRecordForClient(
  participantKey: string,
  raw: Record<string, unknown>
): Record<string, unknown> {
  const addrRaw = (raw.address && typeof raw.address === 'object' ? raw.address : {}) as Record<
    string,
    unknown
  >;
  const hasJoined = Boolean(raw.hasJoined);
  return {
    id: participantKey,
    eventId: String(raw.eventId || ''),
    invitationHash: '', // Never echo invitation credential hash back in session responses
    name: String(raw.name || ''),
    address: {
      line1: String(addrRaw.line1 || ''),
      line2: String(addrRaw.line2 || ''),
      landmark: String(addrRaw.landmark || ''),
      city: String(addrRaw.city || ''),
      state: String(addrRaw.state || ''),
      postalCode: String(addrRaw.postalCode || ''),
      phone: String(addrRaw.phone || ''),
    },
    hobbies: Array.isArray(raw.hobbies) ? raw.hobbies.map((h) => String(h)) : [],
    amazonWishlistUrl: raw.amazonWishlistUrl ? String(raw.amazonWishlistUrl) : '',
    avatarId: String(raw.avatarId || 'elf-m-1'),
    genderPreference: String(raw.genderPreference || 'all'),
    selectedTheme: String(raw.selectedTheme || 'santa'),
    hasJoined,
    onboardingCompleted: Boolean(raw.onboardingCompleted ?? hasJoined),
    hasGoldenDetectiveCrown: Boolean(raw.hasGoldenDetectiveCrown),
    isSuspended: Boolean(raw.isSuspended),
    createdAt: raw.createdAt || null,
    updatedAt: raw.updatedAt || null,
  };
}
