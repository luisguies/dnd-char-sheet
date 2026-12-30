import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config';

/** Fixed callback handled by the mobile app. Never taken from the request. */
export const MOBILE_CALLBACK_URL = 'dndcharsheet://auth';

const STATE_AUDIENCE = 'mobile-oauth-state';
const CODE_TTL_MS = 2 * 60 * 1000;

const CHALLENGE_RE = /^[A-Za-z0-9_-]{43}$/;
const VERIFIER_RE = /^[A-Za-z0-9._~-]{43,128}$/;
const CLIENT_STATE_RE = /^[A-Za-z0-9_-]{16,128}$/;

export interface MobileLogin {
  challenge: string;
  clientState: string;
}

interface PendingCode {
  userId: string;
  challenge: string;
  expiresAt: number;
}

// One-time codes live in memory, which is fine for a single server instance.
const pendingCodes = new Map<string, PendingCode>();

export function parseMobileLogin(query: Record<string, unknown>): MobileLogin | null {
  const { code_challenge: challenge, state: clientState } = query;
  if (typeof challenge !== 'string' || !CHALLENGE_RE.test(challenge)) return null;
  if (typeof clientState !== 'string' || !CLIENT_STATE_RE.test(clientState)) return null;
  return { challenge, clientState };
}

/** Signed OAuth `state` that carries the mobile login through Discord. */
export function signMobileState(login: MobileLogin): string {
  return jwt.sign(login, config.jwt.secret, { audience: STATE_AUDIENCE, expiresIn: '10m' });
}

export function verifyMobileState(state: unknown): MobileLogin | null {
  if (typeof state !== 'string') return null;
  try {
    const payload = jwt.verify(state, config.jwt.secret, {
      audience: STATE_AUDIENCE,
    }) as MobileLogin;
    return { challenge: payload.challenge, clientState: payload.clientState };
  } catch {
    return null;
  }
}

export function mobileCallbackUrl(login: MobileLogin, params: Record<string, string>): string {
  const query = new URLSearchParams({ ...params, state: login.clientState });
  return `${MOBILE_CALLBACK_URL}?${query.toString()}`;
}

export function issueMobileCode(userId: string, challenge: string): string {
  const now = Date.now();
  for (const [key, pending] of pendingCodes) {
    if (pending.expiresAt <= now) pendingCodes.delete(key);
  }
  const code = crypto.randomBytes(32).toString('base64url');
  pendingCodes.set(code, { userId, challenge, expiresAt: now + CODE_TTL_MS });
  return code;
}

/** Consumes a one-time code and returns its user id if the PKCE verifier matches. */
export function redeemMobileCode(code: unknown, verifier: unknown): string | null {
  if (typeof code !== 'string' || typeof verifier !== 'string') return null;
  const pending = pendingCodes.get(code);
  if (!pending) return null;
  pendingCodes.delete(code);
  if (pending.expiresAt <= Date.now() || !VERIFIER_RE.test(verifier)) return null;
  const actual = crypto.createHash('sha256').update(verifier).digest('base64url');
  return crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(pending.challenge))
    ? pending.userId
    : null;
}
