import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest, CreateAccountData } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// Get all accounts
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const { type, isActive } = req.query as { type?: string; isActive?: string };

    const where: { userId: string; type?: string; isActive?: boolean } = { userId };
    if (type) where.type = type;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const accounts = await prisma.account.findMany({
      where,
      include: {
        _count: {
          select: {
            transactions: true
          }
        }
      },
      orderBy: [
        { isActive: 'desc' },
        { name: 'asc' }
      ]
    });

    res.json({
      success: true,
      data: accounts
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Get account by ID
router.get('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const account = await prisma.account.findFirst({
      where: {
        id,
        userId
      },
      include: {
        transactions: {
          take: 10,
          orderBy: { date: 'desc' }
        }
      }
    });

    if (!account) {
      res.status(404).json({
        success: false,
        error: 'Account not found'
      });
      return;
    }

    res.json({
      success: true,
      data: account
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Create account
router.post('/', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const { name, type, balance, currency, description, color, icon, isActive }: CreateAccountData = req.body;

    if (!name || !type) {
      res.status(400).json({
        success: false,
        error: 'Name and type are required'
      });
      return;
    }

    const account = await prisma.account.create({
      data: {
        name,
        type,
        balance: balance ?? 0,
        currency: currency ?? 'RUB',
        description,
        color,
        icon,
        isActive: isActive ?? true,
        userId
      }
    });

    res.status(201).json({
      success: true,
      data: account,
      message: 'Account created successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Update account
router.put('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const updateData: Record<string, unknown> = req.body;

    // Check if account exists and belongs to user
    const existingAccount = await prisma.account.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!existingAccount) {
      res.status(404).json({
        success: false,
        error: 'Account not found'
      });
      return;
    }

    const account = await prisma.account.update({
      where: { id },
      data: updateData
    });

    res.json({
      success: true,
      data: account,
      message: 'Account updated successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Update account balance
router.patch('/:id/balance', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const { balance } = req.body;

    if (balance === undefined) {
      res.status(400).json({
        success: false,
        error: 'Balance is required'
      });
      return;
    }

    // Check if account exists and belongs to user
    const existingAccount = await prisma.account.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!existingAccount) {
      res.status(404).json({
        success: false,
        error: 'Account not found'
      });
      return;
    }

    const account = await prisma.account.update({
      where: { id },
      data: { balance: Number(balance) }
    });

    res.json({
      success: true,
      data: account,
      message: 'Account balance updated successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Toggle account active status
router.patch('/:id/toggle', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    // Check if account exists and belongs to user
    const existingAccount = await prisma.account.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!existingAccount) {
      res.status(404).json({
        success: false,
        error: 'Account not found'
      });
      return;
    }

    const account = await prisma.account.update({
      where: { id },
      data: { isActive: !existingAccount.isActive }
    });

    res.json({
      success: true,
      data: account,
      message: 'Account status updated successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Delete account
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    // Check if account exists and belongs to user
    const existingAccount = await prisma.account.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!existingAccount) {
      res.status(404).json({
        success: false,
        error: 'Account not found'
      });
      return;
    }

    // Check if account has transactions
    const transactionsCount = await prisma.transaction.count({
      where: { accountId: id }
    });

    if (transactionsCount > 0) {
      res.status(400).json({
        success: false,
        error: 'Cannot delete account with transactions'
      });
      return;
    }

    await prisma.account.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

export default router;
