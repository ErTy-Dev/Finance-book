import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest, CreateCategoryData } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// Get all categories
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const { type, top } = req.query as { type?: string; top?: string };

    const where: { userId: string; type?: string; parentId?: null } = { userId };
    if (type) where.type = type;
    if (top === 'true') where.parentId = null; // Только верхние категории

    const categories = await prisma.category.findMany({
      where,
      include: {
        parent: true,
        children: {
          select: {
            id: true,
          }
        },
        _count: {
          select: {
            transactions: true
          }
        }
      },
      orderBy: [
        { type: 'asc' },
        { name: 'asc' }
      ]
    });

    res.json({
      success: true,
      data: categories
    });
    return;
  } catch (error) {
    next(error);
  }
});


// Get category by ID
router.get('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const category = await prisma.category.findFirst({
      where: {
        id,
        userId
      },
      include: {
        parent: true,
        children: true,
        transactions: {
          take: 10,
          orderBy: { date: 'desc' }
        }
      }
    });

    if (!category) {
      res.status(404).json({
        success: false,
        error: 'Category not found'
      });
      return;
    }

    res.json({
      success: true,
      data: category
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Create category
router.post('/', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const { name, description, type, parentId, color, icon, isActive }: CreateCategoryData = req.body;

    if (!name || !type) {
      res.status(400).json({
        success: false,
        error: 'Name and type are required'
      });
      return;
    }

    const category = await prisma.category.create({
      data: {
        name,
        description,
        type,
        parentId,
        color,
        icon,
        isActive: isActive ?? true,
        userId
      },
      include: {
        parent: true,
        children: true
      }
    });

    res.status(201).json({
      success: true,
      data: category,
      message: 'Category created successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Update category
router.put('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const updateData: Record<string, unknown> = req.body;

    // Check if category exists and belongs to user
    const existingCategory = await prisma.category.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!existingCategory) {
      res.status(404).json({
        success: false,
        error: 'Category not found'
      });
      return;
    }

    const category = await prisma.category.update({
      where: { id },
      data: updateData,
      include: {
        parent: true,
        children: true
      }
    });

    res.json({
      success: true,
      data: category,
      message: 'Category updated successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Delete category
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    // Check if category exists and belongs to user
    const existingCategory = await prisma.category.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!existingCategory) {
      res.status(404).json({
        success: false,
        error: 'Category not found'
      });
      return;
    }

    // Check if category has children
    const childrenCount = await prisma.category.count({
      where: { parentId: id }
    });

    if (childrenCount > 0) {
      res.status(400).json({
        success: false,
        error: 'Cannot delete category with subcategories'
      });
      return;
    }

    // Check if category has transactions
    const transactionsCount = await prisma.transaction.count({
      where: { categoryId: id }
    });

    if (transactionsCount > 0) {
      res.status(400).json({
        success: false,
        error: 'Cannot delete category with transactions'
      });
      return;
    }

    await prisma.category.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

export default router;
