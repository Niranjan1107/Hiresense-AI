"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
// import * as authController from '../controllers/auth.controller';
const router = (0, express_1.Router)();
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
exports.default = router;
