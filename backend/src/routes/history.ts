import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest, CreateHistoryData } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// Get all history entries
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const { type, page = 1, limit = 50 } = req.query as { type?: string; page?: string; limit?: string };

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const where: { userId: string; type?: string } = { userId };
    if (type) where.type = type;

    const [history, total] = await Promise.all([
      prisma.history.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take
      }),
      prisma.history.count({ where })
    ]);

    const totalPages = Math.ceil(total / take);

    res.json({
      success: true,
      data: history,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages
      }
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Get history entry by ID
router.get('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const history = await prisma.history.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!history) {
      res.status(404).json({
        success: false,
        error: 'History entry not found'
      });
      return;
    }

    res.json({
      success: true,
      data: history
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Create history entry
router.post('/', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const { type, title, details, meta }: CreateHistoryData = req.body;

    if (!type || !title) {
      res.status(400).json({
        success: false,
        error: 'Type and title are required'
      });
      return;
    }

    const history = await prisma.history.create({
      data: {
        type,
        title,
        details,
        meta: meta ? JSON.stringify(meta) : null,
        userId
      }
    });

    res.status(201).json({
      success: true,
      data: history,
      message: 'History entry created successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Delete history entry
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const history = await prisma.history.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!history) {
      res.status(404).json({
        success: false,
        error: 'History entry not found'
      });
      return;
    }

    await prisma.history.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'History entry deleted successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Clear all history
router.delete('/', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;

    await prisma.history.deleteMany({
      where: { userId }
    });

    res.json({
      success: true,
      message: 'All history cleared successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

export default router;
