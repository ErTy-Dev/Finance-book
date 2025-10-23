import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// Get all history entries for user
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
	try {
		const userId = req.user!.id;
		const {
			page = 1,
			limit = 50,
			type,
			search,
		} = req.query as {
			page?: string;
			limit?: string;
			type?: string;
			search?: string;
		};

		const skip = (Number(page) - 1) * Number(limit);
		const take = Number(limit);

		// Build where clause
		const where: any = {
			userId,
		};

		if (type) {
			where.type = type;
		}

		if (search) {
			where.OR = [{ title: { contains: search } }, { details: { contains: search } }, { type: { contains: search } }];
		}

		const [entries, total] = await Promise.all([
			prisma.history.findMany({
				where,
				orderBy: { createdAt: 'desc' },
				skip,
				take,
			}),
			prisma.history.count({ where }),
		]);

		const totalPages = Math.ceil(total / take);

		res.json({
			success: true,
			data: {
				entries,
				pagination: {
					page: Number(page),
					limit: Number(limit),
					total,
					totalPages,
				},
			},
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Create new history entry
router.post('/', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
	try {
		const userId = req.user!.id;
		const { type, title, details, meta } = req.body;

		// Validate required fields
		if (!type || !title) {
			res.status(400).json({
				success: false,
				error: 'Type and title are required',
			});
			return;
		}

		const entry = await prisma.history.create({
			data: {
				type,
				title,
				details: details || '',
				meta: meta ? JSON.stringify(meta) : null,
				userId,
			},
		});

		res.status(201).json({
			success: true,
			data: entry,
			message: 'History entry created successfully',
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Delete history entry
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
	try {
		const { id } = req.params;
		const userId = req.user!.id;

		// Check if entry exists and belongs to user
		const entry = await prisma.history.findFirst({
			where: {
				id,
				userId,
			},
		});

		if (!entry) {
			res.status(404).json({
				success: false,
				error: 'History entry not found',
			});
			return;
		}

		await prisma.history.delete({
			where: { id },
		});

		res.json({
			success: true,
			message: 'History entry deleted successfully',
		});
		return;
	} catch (error) {
		next(error);
	}
});

// Clear all history entries for user
router.delete('/', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
	try {
		const userId = req.user!.id;

		await prisma.history.deleteMany({
			where: { userId },
		});

		res.json({
			success: true,
			message: 'All history entries cleared successfully',
		});
		return;
	} catch (error) {
		next(error);
	}
});

export default router;
