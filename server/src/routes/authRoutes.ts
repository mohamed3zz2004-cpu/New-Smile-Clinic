import { adminOnly, rateLimit } from '../middleware/auth.js';
import { Router } from 'express';
import { login, logout, getCredentials, updateCredentials } from '../controllers/authController.js';

const router = Router();

router.post('/login', rateLimit('login', 10), login);
router.post('/logout', logout);
router.use(adminOnly);
router.get('/credentials', getCredentials);
router.put('/credentials', rateLimit('change', 10), updateCredentials);

export default router;
