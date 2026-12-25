import { randomBytes } from 'node:crypto';
import type { Request, RequestHandler } from 'express';

type Access = { role: 'admin' } | { role: 'booking'; patientId: string; appointmentId: string };
const sessions = new Map<string, Access & { expires: number }>();

export function issueSession(access: Access) {
  const token = randomBytes(32).toString('hex');
  sessions.set(token, { ...access, expires: Date.now() + 8 * 60 * 60 * 1000 });
  return token;
}

function bearer(req: Request) {
  return req.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/i)?.[1] ?? '';
}

export function revokeSession(req: Request) {
  sessions.delete(bearer(req));
}

export function revokeOtherAdmins(req: Request) {
  for (const [token, session] of sessions) {
    if (session.role === 'admin' && token !== bearer(req)) sessions.delete(token);
  }
}

export function accessFor(req: Request) {
  const session = sessions.get(bearer(req));
  return session && session.expires > Date.now() ? session : undefined;
}

function authorize(allowBooking?: (req: Request, access: Extract<Access, {role: 'booking'}>) => boolean): RequestHandler {
  return (req, res, next) => {
    const access = accessFor(req);
    if (!access) return res.status(401).json({ success: false, message: 'Sign in again / يرجى تسجيل الدخول مجدداً' });
    if (access.role === 'admin' || allowBooking?.(req, access)) return next();
    res.status(403).json({ success: false, message: 'Access denied' });
  };
}

export const adminOnly = authorize();
export const patientAccess = authorize((req, access) => req.params.id === access.patientId);
export const bookingAccess = authorize((req, access) => req.params.id === access.appointmentId);
export const cancelAccess = authorize((req, access) =>
  req.params.id === access.appointmentId && req.body?.status === 'Cancelled'
);

const attempts = new Map<string, { count: number; expires: number }>();

export function rateLimit(scope: string, limit: number): RequestHandler {
  return (req, res, next) => {
    const key = scope + ':' + req.ip;
    let window = attempts.get(key);
    if (!window || window.expires <= Date.now()) {
      window = { count: 0, expires: Date.now() + 60_000 };
      attempts.set(key, window);
    }
    if (++window.count > limit) return res.status(429).json({ success: false, message: 'Please try again in a minute' });
    next();
  };
}

setInterval(() => {
  for (const [key, session] of sessions) if (session.expires <= Date.now()) sessions.delete(key);
  for (const [key, window] of attempts) if (window.expires <= Date.now()) attempts.delete(key);
}, 60_000).unref();
