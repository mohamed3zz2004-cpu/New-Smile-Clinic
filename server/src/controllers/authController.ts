import type { RequestHandler } from 'express';
import { z } from 'zod';
import { adminEmail, changeAdmin, passwordSchema, verifyAdmin } from '../services/adminAccount.js';
import { issueSession, revokeOtherAdmins, revokeSession } from '../middleware/auth.js';

const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(256) });
const updateSchema = z.object({
  currentPassword: z.string().min(1).max(256),
  newEmail: z.string().trim().email().optional(),
  newPassword: passwordSchema.optional(),
}).refine(input => !!(input.newEmail || input.newPassword));

export const login: RequestHandler = (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  if (!verifyAdmin(email, password)) {
    return res.status(401).json({ success: false, message: 'بيانات الدخول غير صحيحة / Invalid credentials' });
  }
  res.json({
    success: true,
    token: issueSession({ role: 'admin' }),
    user: { email: adminEmail(), role: 'Doctor', name: 'د. تامر الليثي / الإدارة' },
  });
};

export const logout: RequestHandler = (req, res) => {
  revokeSession(req);
  res.sendStatus(204);
};

export const getCredentials: RequestHandler = (_req, res) => {
  res.json({ success: true, email: adminEmail() });
};

export const updateCredentials: RequestHandler = (req, res) => {
  const { currentPassword, newEmail, newPassword } = updateSchema.parse(req.body);
  if (!verifyAdmin(adminEmail()!, currentPassword)) {
    return res.status(403).json({ success: false, message: 'كلمة المرور الحالية غير صحيحة / Incorrect current password' });
  }
  const email = changeAdmin(newEmail, newPassword);
  revokeOtherAdmins(req);
  res.json({ success: true, email, message: 'Credentials updated' });
};
