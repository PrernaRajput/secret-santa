import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createApiRouter } from '../../../server';
import {
  hashInvitationToken,
  sanitizeParticipantRecordForClient,
  type FirestoreDocLookup,
  type ServerSessionRecord,
} from '../../../server/sessionAuth';
import { generateSecureTokenHex, sha256Hex } from '../crypto';
import {
  canManageGroupPolicy,
  hasGroupPermissionPolicy,
  parseIncomingInviteLocation,
} from '../rbacLogic';

interface MockDbState {
  invitations: Record<string, Record<string, unknown>>;
  participants: Record<string, Record<string, unknown>>;
}

function createMockLookup(state: MockDbState): FirestoreDocLookup {
  return async (collectionName, docId) => {
    if (collectionName === 'invitations') {
      return state.invitations[docId] ? { ...state.invitations[docId] } : null;
    }
    if (collectionName === 'participants') {
      return state.participants[docId] ? { ...state.participants[docId] } : null;
    }
    return null;
  };
}

async function startTestServer(
  state: MockDbState,
  sessionSecret = 'test-session-secret-0123456789abcdef'
) {
  const sessionStore = new Map<string, ServerSessionRecord>();
  const app = express();
  app.use(express.json());
  app.use(
    '/api',
    createApiRouter({
      lookupDoc: createMockLookup(state),
      sessionSecret,
      sessionStore,
    })
  );

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return { server, baseUrl, sessionStore };
}

function extractCookiePair(setCookieHeader: string | null): string {
  if (!setCookieHeader) return '';
  return setCookieHeader.split(';')[0] || '';
}

describe('reusable personal invitation links across browsers & devices', () => {
  const activeServers: Array<{ close: (cb?: () => void) => void }> = [];

  beforeAll(() => {
    if (typeof (globalThis as { window?: unknown }).window === 'undefined') {
      (globalThis as { window: { crypto: Crypto } }).window = {
        crypto: globalThis.crypto,
      };
    }
  });

  afterEach(async () => {
    while (activeServers.length > 0) {
      const s = activeServers.pop();
      if (s) {
        await new Promise<void>((resolve) => s.close(() => resolve()));
      }
    }
  });

  it('1. hashes raw token with SHA-256 and requires claim before issuing a browser session on first visit', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Priya',
          status: 'pending',
          reusable: true,
          participantKey: '',
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {},
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const unclaimedRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    expect(unclaimedRes.status).toBe(409);
    const unclaimedJson = await unclaimedRes.json();
    expect(unclaimedJson.needsClaim).toBe(true);

    // Simulate Firestore atomic claim (pending -> active + bound participantKey)
    state.invitations[tokenHash].status = 'active';
    state.invitations[tokenHash].participantKey = pk;
    state.participants[pk] = {
      eventId: 'default-secret-santa-2026',
      invitationHash: tokenHash,
      name: 'Priya Sharma',
      hasJoined: true,
      onboardingCompleted: true,
      avatarId: 'santa-hat-girl',
      selectedTheme: 'santa',
      hobbies: ['Coffee', 'Novels'],
      address: { city: 'Bengaluru', state: 'KA', postalCode: '560001' },
    };

    const claimedRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    expect(claimedRes.status).toBe(200);
    const claimedJson = await claimedRes.json();
    expect(claimedJson.authenticated).toBe(true);
    expect(claimedJson.participantKey).toBe(pk);
    expect(claimedJson.onboardingCompleted).toBe(true);
  });

  it('2. restores returning participant session cleanly on same-browser reload via HttpOnly cookie', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Aarav',
          status: 'active',
          reusable: true,
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: {
          eventId: 'default-secret-santa-2026',
          invitationHash: tokenHash,
          name: 'Aarav Patel',
          hasJoined: true,
          onboardingCompleted: true,
          avatarId: 'elf-mischief',
          selectedTheme: 'funny',
          hobbies: ['Chess'],
          address: { city: 'Mumbai', state: 'MH', postalCode: '400001' },
        },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const loginRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const cookie = extractCookiePair(loginRes.headers.get('set-cookie'));
    expect(cookie).toContain('ss_participant_session=');

    const reloadRes = await fetch(`${baseUrl}/api/participants/me`, {
      headers: { Cookie: cookie },
    });
    expect(reloadRes.status).toBe(200);
    const reloadJson = await reloadRes.json();
    expect(reloadJson.authenticated).toBe(true);
    expect(reloadJson.participantKey).toBe(pk);
    expect(reloadJson.profile.name).toBe('Aarav Patel');
  });

  it('3. authenticates same personal URL from a second browser/device returning the same participantKey without duplicate registration', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'group-festive-2026',
          label: 'Rohan',
          status: 'active',
          reusable: true,
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: {
          eventId: 'group-festive-2026',
          invitationHash: tokenHash,
          name: 'Rohan Mehta',
          hasJoined: true,
          avatarId: 'bearded-cozy-boy',
          selectedTheme: 'chocolate',
          hobbies: ['Vinyl', 'Espresso'],
          address: { line1: '42 MG Road', city: 'Pune', state: 'MH', postalCode: '411001' },
        },
      },
    };

    const { server, baseUrl, sessionStore } = await startTestServer(state);
    activeServers.push(server);

    // Device A opens link
    const deviceARes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const deviceAJson = await deviceARes.json();
    const cookieA = extractCookiePair(deviceARes.headers.get('set-cookie'));

    // Device B (fresh browser, no cookie/storage) opens same personal link
    const deviceBRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const deviceBJson = await deviceBRes.json();
    const cookieB = extractCookiePair(deviceBRes.headers.get('set-cookie'));

    expect(deviceARes.status).toBe(200);
    expect(deviceBRes.status).toBe(200);
    expect(deviceAJson.participantKey).toBe(pk);
    expect(deviceBJson.participantKey).toBe(pk);
    expect(deviceBJson.onboardingCompleted).toBe(true);
    expect(deviceBJson.profile.name).toBe('Rohan Mehta');
    expect(cookieA).not.toBe(cookieB);
    expect(sessionStore.size).toBe(2);
  });

  it('4. supports backward-compatibility with legacy claimed links missing the reusable flag', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Legacy Guest',
          status: 'claimed',
          // Note: legacy records do not have a `reusable` field
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: {
          eventId: 'default-secret-santa-2026',
          invitationHash: tokenHash,
          name: 'Neha Verma',
          hasJoined: true,
          avatarId: 'holly-princess',
          selectedTheme: 'santa',
          hobbies: ['Painting'],
        },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const res = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.participantKey).toBe(pk);
    expect(json.profile.name).toBe('Neha Verma');
    expect(json.onboardingCompleted).toBe(true);
  });

  it('5. preserves profile fields, Golden Detective Crown, wishlist, and hobbies across devices', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Ananya',
          status: 'active',
          reusable: true,
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: {
          eventId: 'default-secret-santa-2026',
          invitationHash: tokenHash,
          name: 'Ananya Iyer',
          hasJoined: true,
          hasGoldenDetectiveCrown: true,
          amazonWishlistUrl: 'https://www.amazon.in/hz/wishlist/ls/ABC123',
          hobbies: ['Matcha', 'Sketching', 'Jazz'],
          avatarId: 'star-buns-girl',
          selectedTheme: 'chocolate',
          address: {
            line1: '10 Park Street',
            city: 'Kolkata',
            state: 'WB',
            postalCode: '700016',
            phone: '9876543210',
          },
        },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const res = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.profile.hasGoldenDetectiveCrown).toBe(true);
    expect(json.profile.amazonWishlistUrl).toBe('https://www.amazon.in/hz/wishlist/ls/ABC123');
    expect(json.profile.hobbies).toEqual(['Matcha', 'Sketching', 'Jazz']);
    expect(json.profile.address.city).toBe('Kolkata');
  });

  it('6. preserves incomplete onboarding draft (hasJoined: false) across device switch', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Kabir',
          status: 'active',
          reusable: true,
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: {
          eventId: 'default-secret-santa-2026',
          invitationHash: tokenHash,
          name: '',
          hasJoined: false,
          onboardingCompleted: false,
          avatarId: 'penguin-hoodie',
          selectedTheme: 'funny',
        },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const res = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.participantKey).toBe(pk);
    expect(json.onboardingCompleted).toBe(false);
    expect(json.profile.hasJoined).toBe(false);
    expect(json.profile.avatarId).toBe('penguin-hoodie');
  });

  it('7. rejects malformed tokens with 400 and unknown tokens with 401', async () => {
    const { server, baseUrl } = await startTestServer({ invitations: {}, participants: {} });
    activeServers.push(server);

    const malformedRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: 'short-invalid-token' }),
    });
    expect(malformedRes.status).toBe(400);

    const unknownRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: crypto.randomBytes(32).toString('hex') }),
    });
    expect(unknownRes.status).toBe(401);
  });

  it('8. rejects revoked invitations with 403 and invalidates active HttpOnly sessions immediately', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Meera',
          status: 'active',
          reusable: true,
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: {
          eventId: 'default-secret-santa-2026',
          invitationHash: tokenHash,
          name: 'Meera Nair',
          hasJoined: true,
        },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const loginRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const cookie = extractCookiePair(loginRes.headers.get('set-cookie'));
    expect(loginRes.status).toBe(200);

    // Admin revokes invitation in Firestore
    state.invitations[tokenHash].status = 'revoked';
    state.invitations[tokenHash].revokedAt = new Date().toISOString();

    const replayRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    expect(replayRes.status).toBe(403);
    expect((await replayRes.json()).revoked).toBe(true);

    const meRes = await fetch(`${baseUrl}/api/participants/me`, {
      headers: { Cookie: cookie },
    });
    expect(meRes.status).toBe(403);
    expect(meRes.headers.get('set-cookie')).toContain('Max-Age=0');
  });

  it('9. rejects expired invitations on both /api/auth/invitation and /api/participants/me', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Expired User',
          status: 'active',
          reusable: true,
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: { eventId: 'default-secret-santa-2026', invitationHash: tokenHash, name: 'Test', hasJoined: true },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const loginRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const cookie = extractCookiePair(loginRes.headers.get('set-cookie'));

    // Expire link
    state.invitations[tokenHash].expiresAt = new Date(Date.now() - 10_000).toISOString();

    const expiredAuth = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    expect(expiredAuth.status).toBe(401);
    expect((await expiredAuth.json()).expired).toBe(true);

    const meRes = await fetch(`${baseUrl}/api/participants/me`, {
      headers: { Cookie: cookie },
    });
    expect(meRes.status).toBe(403);
    expect(meRes.headers.get('set-cookie')).toContain('Max-Age=0');
  });

  it('10. rejects suspended participant accounts on /api/auth/invitation and /api/participants/me', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Suspended',
          status: 'active',
          reusable: true,
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: {
          eventId: 'default-secret-santa-2026',
          invitationHash: tokenHash,
          name: 'Blocked User',
          hasJoined: true,
          isSuspended: false,
        },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const loginRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const cookie = extractCookiePair(loginRes.headers.get('set-cookie'));

    state.participants[pk].isSuspended = true;

    const authBlocked = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    expect(authBlocked.status).toBe(403);
    expect((await authBlocked.json()).suspended).toBe(true);

    const meBlocked = await fetch(`${baseUrl}/api/participants/me`, {
      headers: { Cookie: cookie },
    });
    expect(meBlocked.status).toBe(403);
    expect((await meBlocked.json()).suspended).toBe(true);
    expect(meBlocked.headers.get('set-cookie')).toContain('Max-Age=0');
  });

  it('11. link rotation invalidates old token and binds new token directly to existing participantKey', async () => {
    const oldToken = crypto.randomBytes(32).toString('hex');
    const oldHash = hashInvitationToken(oldToken);
    const newToken = crypto.randomBytes(32).toString('hex');
    const newHash = hashInvitationToken(newToken);
    const pk = crypto.randomBytes(32).toString('hex');

    const state: MockDbState = {
      invitations: {
        [oldHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Devika',
          status: 'revoked',
          reusable: true,
          participantKey: pk,
          revokedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
        [newHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Devika',
          status: 'active',
          reusable: true,
          participantKey: pk,
          rotatedFromHash: oldHash,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: {
          eventId: 'default-secret-santa-2026',
          invitationHash: newHash,
          name: 'Devika Rao',
          hasJoined: true,
          hobbies: ['Pottery'],
        },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const oldRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: oldToken }),
    });
    expect(oldRes.status).toBe(403);

    const newRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: newToken }),
    });
    expect(newRes.status).toBe(200);
    const newJson = await newRes.json();
    expect(newJson.participantKey).toBe(pk);
    expect(newJson.profile.name).toBe('Devika Rao');
  });

  it('12. enforces HttpOnly/Secure/SameSite=None/Partitioned cookie flags, no-store headers, and rejects forged cookies', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Security Check',
          status: 'active',
          reusable: true,
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: { eventId: 'default-secret-santa-2026', invitationHash: tokenHash, name: 'Sec User', hasJoined: true },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const res = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });

    const setCookie = res.headers.get('set-cookie') || '';
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('Secure');
    expect(setCookie).toContain('SameSite=None');
    expect(setCookie).toContain('Partitioned');
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('referrer-policy')).toBe('no-referrer');

    const forgedCookie = `ss_participant_session=${encodeURIComponent(
      `${Buffer.from(JSON.stringify({ sid: 'a'.repeat(32), pk, eid: 'e', th: tokenHash, exp: Date.now() + 60000 })).toString('base64url')}.${'0'.repeat(64)}`
    )}`;
    const forgedRes = await fetch(`${baseUrl}/api/participants/me`, {
      headers: { Cookie: forgedCookie },
    });
    expect(forgedRes.status).toBe(401);
  });

  it('13. rejects cross-site CSRF requests missing X-Requested-With and mismatched Origin on auth & logout', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const { server, baseUrl } = await startTestServer({ invitations: {}, participants: {} });
    activeServers.push(server);

    const csrfInviteRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil-attacker.example',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    expect(csrfInviteRes.status).toBe(403);

    const csrfLogoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: {
        Origin: 'https://evil-attacker.example',
      },
    });
    expect(csrfLogoutRes.status).toBe(403);
  });

  it('14. prevents IDOR by ignoring victim participantKey query parameters on /api/participants/me', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const ownPk = crypto.randomBytes(32).toString('hex');
    const victimPk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Own User',
          status: 'active',
          reusable: true,
          participantKey: ownPk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [ownPk]: { eventId: 'default-secret-santa-2026', invitationHash: tokenHash, name: 'Own User', hasJoined: true },
        [victimPk]: { eventId: 'default-secret-santa-2026', invitationHash: 'b'.repeat(64), name: 'Victim User', hasJoined: true },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const loginRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const cookie = extractCookiePair(loginRes.headers.get('set-cookie'));

    const idorAttempt = await fetch(`${baseUrl}/api/participants/me?participantKey=${victimPk}`, {
      headers: { Cookie: cookie },
    });
    expect(idorAttempt.status).toBe(200);
    const json = await idorAttempt.json();
    expect(json.participantKey).toBe(ownPk);
    expect(json.profile.name).toBe('Own User');
  });

  it('15. revokes server session and clears cookie on POST /api/auth/logout', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');
    const state: MockDbState = {
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Logout User',
          status: 'active',
          reusable: true,
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: { eventId: 'default-secret-santa-2026', invitationHash: tokenHash, name: 'Logout User', hasJoined: true },
      },
    };

    const { server, baseUrl } = await startTestServer(state);
    activeServers.push(server);

    const loginRes = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const cookie = extractCookiePair(loginRes.headers.get('set-cookie'));

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: cookie,
        'X-Requested-With': 'SecretSantaApp',
      },
    });
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers.get('set-cookie')).toContain('Max-Age=0');

    const postLogoutMe = await fetch(`${baseUrl}/api/participants/me`, {
      headers: { Cookie: cookie },
    });
    expect(postLogoutMe.status).toBe(401);
  });

  it('16. enforces per-IP rate limiting on POST /api/auth/invitation with 429', async () => {
    const { server, baseUrl } = await startTestServer({ invitations: {}, participants: {} });
    activeServers.push(server);

    let got429 = false;
    for (let i = 0; i < 32; i++) {
      const res = await fetch(`${baseUrl}/api/auth/invitation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'SecretSantaApp',
          'X-Forwarded-For': '203.0.113.77',
        },
        body: JSON.stringify({ token: crypto.randomBytes(32).toString('hex') }),
      });
      if (res.status === 429) {
        got429 = true;
        break;
      }
    }
    expect(got429).toBe(true);
  });

  it('17. generates unique >=256-bit cryptographically random tokens and matching one-way SHA-256 digests', async () => {
    const samples = Array.from({ length: 12 }, () => generateSecureTokenHex(32));
    expect(new Set(samples).size).toBe(12);
    for (const token of samples) {
      expect(token).toMatch(/^[a-f0-9]{64}$/);
      const clientDigest = await sha256Hex(token);
      const serverDigest = hashInvitationToken(token);
      expect(clientDigest).toBe(serverDigest);
      expect(clientDigest).not.toBe(token);
    }
  });

  it('18. validates RBAC permissions for invite management/rotation and parses /join?token URLs', () => {
    const admin = { id: 'u1', role: 'ADMIN' as const, status: 'ACTIVE' as const };
    const organiser = { id: 'u2', role: 'ORGANISER' as const, status: 'ACTIVE' as const };
    const participant = { id: 'u3', role: 'PARTICIPANT' as const, status: 'ACTIVE' as const };
    const scopedGrant = {
      groupId: 'grp-1',
      userId: 'u2',
      role: 'MANAGER' as const,
      active: true,
      permissions: ['INVITE_MANAGE' as const],
    };

    expect(hasGroupPermissionPolicy(admin, null, 'grp-1', 'INVITE_MANAGE')).toBe(true);
    expect(hasGroupPermissionPolicy(organiser, scopedGrant, 'grp-1', 'INVITE_MANAGE')).toBe(true);
    expect(hasGroupPermissionPolicy(organiser, scopedGrant, 'grp-2', 'INVITE_MANAGE')).toBe(false);
    expect(canManageGroupPolicy(participant, scopedGrant, 'grp-1')).toBe(false);

    const parsed = parseIncomingInviteLocation('/join', `?token=${'c'.repeat(64)}`);
    expect(parsed).toEqual({ kind: 'personal', token: 'c'.repeat(64) });
  });

  it('19. strips invitationHash from sanitized client profile payloads and never echoes tokens in JSON', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashInvitationToken(rawToken);
    const pk = crypto.randomBytes(32).toString('hex');

    const sanitized = sanitizeParticipantRecordForClient(pk, {
      eventId: 'default-secret-santa-2026',
      invitationHash: tokenHash,
      name: 'Sanitized User',
      hasJoined: true,
    });
    expect(sanitized.invitationHash).toBe('');

    const { server, baseUrl } = await startTestServer({
      invitations: {
        [tokenHash]: {
          eventId: 'default-secret-santa-2026',
          label: 'Sanitized User',
          status: 'active',
          reusable: true,
          participantKey: pk,
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
      participants: {
        [pk]: {
          eventId: 'default-secret-santa-2026',
          invitationHash: tokenHash,
          name: 'Sanitized User',
          hasJoined: true,
        },
      },
    });
    activeServers.push(server);

    const res = await fetch(`${baseUrl}/api/auth/invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'SecretSantaApp',
      },
      body: JSON.stringify({ token: rawToken }),
    });
    const text = await res.text();
    expect(text).not.toContain(rawToken);
    expect(text).not.toContain(tokenHash);
  });

  it('20. never stores or reads participant keys or invitation tokens in localStorage', () => {
    const filesToAudit = [
      path.resolve(process.cwd(), 'src/App.tsx'),
      path.resolve(process.cwd(), 'server/sessionAuth.ts'),
      path.resolve(process.cwd(), 'src/services/secretSantaService.ts'),
    ];
    for (const filePath of filesToAudit) {
      const content = fs.readFileSync(filePath, 'utf8');
      const localStorageApiLines = content
        .split('\n')
        .filter((line) => !line.trim().startsWith('//') && line.includes('localStorage.'));
      for (const line of localStorageApiLines) {
        expect(line).toContain('THEME_PREF_KEY');
      }
    }
  });
});
