import { Router } from 'express';
import { login, refresh, logout, me } from '../controllers/authController.js';
import { loginSchema, refreshSchema, logoutSchema } from '../validators/auth.js';
import { authenticate } from '../middlewares/auth.js';

/* validador inline simple */
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false });
  if (error) return res.status(400).json({ error: 'BadRequest', message: error.message });
  req.body = value; next();
};

const router = Router();

/* POST /api/v1/auth/login */
router.post('/login',   validate(loginSchema),   login);

/* POST /api/v1/auth/refresh */
router.post('/refresh', validate(refreshSchema), refresh);

/* POST /api/v1/auth/logout */
router.post('/logout',  validate(logoutSchema),  logout);

/* GET /api/v1/auth/me  (JWT) */
router.get('/me', authenticate, me);

export default router;
