"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const error_middleware_1 = require("./middleware/error.middleware");
dotenv_1.default.config();
const app = (0, express_1.default)();
// Middleware
app.use((0, cors_1.default)());
app.use((0, helmet_1.default)());
app.use((0, morgan_1.default)('dev'));
app.use(express_1.default.json());
// Routes
app.use('/api/auth', auth_routes_1.default);
// Add empty routes for others for now to avoid 404 on frontend proxy
app.use('/api/dashboard', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/resume', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/jd', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/interview', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/coding', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/roadmap', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/analytics', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/chat', (req, res) => { res.json({ success: true, data: {} }); });
// Error handling
app.use(error_middleware_1.errorMiddleware);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
