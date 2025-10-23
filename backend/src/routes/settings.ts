import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { hashPassword, comparePassword } from '../utils/password';
import { AuthenticatedRequest } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// Get user settings
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
	try {
		const userId = req.user!.id;

		// Get user profile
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

		// Get user settings (create default if not exists)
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
	} catch (error) {
		next(error);
	}
});

// Update user profile
router.put('/profile', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
	try {
		const userId = req.user!.id;
		const { name, email } = req.body;

		// Validate required fields
		if (!name || !email) {
			res.status(400).json({
				success: false,
				error: 'Name and email are required',
			});
			return;
		}

		// Check if email is already taken by another user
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

		// Update user profile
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
	} catch (error) {
		next(error);
	}
});

// Update user settings
router.put('/settings', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
	try {
		const userId = req.user!.id;
		const { emailNotifications, pushNotifications, language, theme } = req.body;

		// Update or create settings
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
	} catch (error) {
		next(error);
	}
});

// Change password
router.put('/password', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
	try {
		const userId = req.user!.id;
		const { currentPassword, newPassword } = req.body;

		// Validate required fields
		if (!currentPassword || !newPassword) {
			res.status(400).json({
				success: false,
				error: 'Current password and new password are required',
			});
			return;
		}

		// Get user with password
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

		const isCurrentPasswordValid = await comparePassword(currentPassword, user.password);

		if (!isCurrentPasswordValid) {
			res.status(400).json({
				success: false,
				error: 'Current password is incorrect',
			});
			return;
		}

		// Hash new password
		const hashedNewPassword = await hashPassword(newPassword);

		// Update password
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
	} catch (error) {
		next(error);
	}
});

export default router;
