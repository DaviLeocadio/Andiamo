import express from 'express';
import { loginController, logoutController } from '../controllers/AuthController.js';

const router = express.Router();

// Login
router.post('/login', loginController);

// Logout
router.post('/logout', logoutController)

router.options('/', (req, res) => {
  res.setHeader('Allow', 'POST, OPTIONS');
  res.status(204).send();
});

export default router;