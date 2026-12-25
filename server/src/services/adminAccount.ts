import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const accountFile = fileURLToPath(new URL('../../.local/admin.json', import.meta.url));
const savedAccount = z.object({
  email: z.email(),
  salt: z.string().length(32),
  hash: z.string().length(128),
});

export const passwordSchema = z.string().min(12).max(256).refine(value => !!value.trim());

function passwordFields(password: string) {
  const salt = randomBytes(16).toString('hex');
  return { salt, hash: scryptSync(password, salt, 64).toString('hex') };
}

function saveAccount(next: z.infer<typeof savedAccount>) {
  mkdirSync(dirname(accountFile), { recursive: true, mode: 0o700 });
  writeFileSync(accountFile + '.tmp', JSON.stringify(next), { mode: 0o600 });
  renameSync(accountFile + '.tmp', accountFile);
  return next;
}

function loadAccount() {
  if (existsSync(accountFile)) {
    return savedAccount.parse(JSON.parse(readFileSync(accountFile, 'utf8')));
  }
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email && !password) {
    console.warn('Admin login disabled. Configure ADMIN_EMAIL and ADMIN_PASSWORD in server/.env.');
    return;
  }
  if (!z.email().safeParse(email).success || !passwordSchema.safeParse(password).success) {
    throw new Error('Configure a valid ADMIN_EMAIL and a 12–256 character ADMIN_PASSWORD.');
  }
  return saveAccount({ email: email!, ...passwordFields(password!) });
}

let account = loadAccount();

export function adminEmail() {
  return account?.email;
}

export function verifyAdmin(email: string, password: string) {
  if (!account || account.email.toLowerCase() !== email.toLowerCase()) return false;
  return timingSafeEqual(scryptSync(password, account.salt, 64), Buffer.from(account.hash, 'hex'));
}

export function changeAdmin(email?: string, password?: string) {
  if (!account) throw new Error('No account configured');
  account = saveAccount({
    ...account,
    email: email ?? account.email,
    ...(password && passwordFields(password)),
  });
  return account.email;
}
