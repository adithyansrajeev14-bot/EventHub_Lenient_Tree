import { Router } from 'express';
import { demoLogin, demoRegister, getMe } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/me', requireAuth, getMe);
router.post('/demo-login', demoLogin);
router.post('/demo-register', demoRegister);

export default router;
