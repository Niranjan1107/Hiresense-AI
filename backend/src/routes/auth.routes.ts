import { Router } from 'express';
// import * as authController from '../controllers/auth.controller';

const router = Router();

// Mock endpoints for now
router.post('/register', (req, res) => {
  res.json({
    success: true,
    data: {
      user: { id: 'mock', name: req.body.name, email: req.body.email, role: 'user' },
      access_token: 'mock_token'
    }
  });
});

router.post('/login', (req, res) => {
  res.json({
    success: true,
    data: {
      user: { id: 'mock', name: req.body.email.split('@')[0], email: req.body.email, role: 'user' },
      access_token: 'mock_token'
    }
  });
});

export default router;
