"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const password_1 = require("../utils/password");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
router.get('/', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
            },
        });
        if (!user) {
            res.status(404).json({
                success: false,
                error: 'User not found',
            });
            return;
        }
        let settings = await prisma.userSettings.findUnique({
            where: { userId },
        });
        if (!settings) {
            settings = await prisma.userSettings.create({
                data: {
                    userId,
                    emailNotifications: true,
                    pushNotifications: true,
                    language: 'ru',
                    theme: 'light',
                },
            });
        }
        res.json({
            success: true,
            data: {
                profile: user,
                settings,
            },
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.put('/profile', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { name, email } = req.body;
        if (!name || !email) {
            res.status(400).json({
                success: false,
                error: 'Name and email are required',
            });
            return;
        }
        const existingUser = await prisma.user.findFirst({
            where: {
                email,
                id: { not: userId },
            },
        });
        if (existingUser) {
            res.status(400).json({
                success: false,
                error: 'Email is already taken',
            });
            return;
        }
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                name,
                email,
            },
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
            },
        });
        res.json({
            success: true,
            data: updatedUser,
            message: 'Profile updated successfully',
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.put('/settings', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { emailNotifications, pushNotifications, language, theme } = req.body;
        const settings = await prisma.userSettings.upsert({
            where: { userId },
            update: {
                emailNotifications: emailNotifications ?? undefined,
                pushNotifications: pushNotifications ?? undefined,
                language: language ?? undefined,
                theme: theme ?? undefined,
            },
            create: {
                userId,
                emailNotifications: emailNotifications ?? true,
                pushNotifications: pushNotifications ?? true,
                language: language ?? 'ru',
                theme: theme ?? 'light',
            },
        });
        res.json({
            success: true,
            data: settings,
            message: 'Settings updated successfully',
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.put('/password', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            res.status(400).json({
                success: false,
                error: 'Current password and new password are required',
            });
            return;
        }
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            res.status(404).json({
                success: false,
                error: 'User not found',
            });
            return;
        }
        const isCurrentPasswordValid = await (0, password_1.comparePassword)(currentPassword, user.password);
        if (!isCurrentPasswordValid) {
            res.status(400).json({
                success: false,
                error: 'Current password is incorrect',
            });
            return;
        }
        const hashedNewPassword = await (0, password_1.hashPassword)(newPassword);
        await prisma.user.update({
            where: { id: userId },
            data: {
                password: hashedNewPassword,
            },
        });
        res.json({
            success: true,
            message: 'Password changed successfully',
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=settings.js.map