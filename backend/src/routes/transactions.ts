import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest, TransactionQueryParams, TransactionOrderBy } from '../types';

// Utility function to parse tags from JSON string to array
const parseTransactionTags = (transaction: { tags?: string | string[] | null }) => {
  if (transaction.tags) {
    try {
      transaction.tags = JSON.parse(transaction.tags as string);
    } catch {
      transaction.tags = [];
    }
  } else {
    transaction.tags = [];
  }
  return transaction;
};

const router = express.Router();
const prisma = new PrismaClient();

// Get all transactions with filters and pagination
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
  try {
    const userId = req.user!.id;
    const {
      page = 1,
      limit = 20,
      sortBy = 'date',
      sortOrder = 'desc',
      type,
      dateFrom,
      dateTo,
      categoryId,
      accountId,
      amountMin,
      amountMax,
      search,
    } = req.query as TransactionQueryParams;

    // Логируем параметры для отладки
    console.log('🔍 Transaction filters:', {
      dateFrom,
      dateTo,
      type,
      categoryId,
      accountId,
      search
    });

    // Парсим массивы из query параметров (Express парсит массивы как 'key[]': value)
    const parsedCategoryIds = req.query['categoryIds[]'] ? 
      (Array.isArray(req.query['categoryIds[]']) ? req.query['categoryIds[]'] : [req.query['categoryIds[]']]) : 
      undefined;
    const parsedAccountIds = req.query['accountIds[]'] ? 
      (Array.isArray(req.query['accountIds[]']) ? req.query['accountIds[]'] : [req.query['accountIds[]']]) : 
      undefined;
    const parsedTags = req.query['tags[]'] ? 
      (Array.isArray(req.query['tags[]']) ? req.query['tags[]'] : [req.query['tags[]']]) : 
      undefined;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // Build where clause
    const where: Record<string, unknown> = {
      userId
    };

    if (type) where.type = type;
    
    // Категории
    if (categoryId) {
      where.categoryId = categoryId;
    } else if (parsedCategoryIds && parsedCategoryIds.length > 0) {
      where.categoryId = { in: parsedCategoryIds };
    }
    
    // Счета
    if (accountId) {
      where.accountId = accountId;
    } else if (parsedAccountIds && parsedAccountIds.length > 0) {
      where.accountId = { in: parsedAccountIds };
    }

    // Обработка диапазона сумм
    if (amountMin !== undefined || amountMax !== undefined) {
      const amountFilter: Record<string, number> = {};
      if (amountMin !== undefined) amountFilter.gte = Number(amountMin);
      if (amountMax !== undefined) amountFilter.lte = Number(amountMax);
      where.amount = amountFilter;
    }

    if (dateFrom || dateTo) {
      const dateFilter: Record<string, Date> = {};
      if (dateFrom) {
        // Для dateFrom используем начало дня
        const fromDate = new Date(dateFrom as string);
        fromDate.setHours(0, 0, 0, 0);
        dateFilter.gte = fromDate;
        console.log('📅 DateFrom filter:', fromDate.toISOString());
      }
      if (dateTo) {
        // Для dateTo используем конец дня
        const toDate = new Date(dateTo as string);
        toDate.setHours(23, 59, 59, 999);
        dateFilter.lte = toDate;
        console.log('📅 DateTo filter:', toDate.toISOString());
      }
      where.date = dateFilter;
      console.log('📅 Final date filter:', dateFilter);
    }

    if (search) {
      where.description = {
        contains: search.toLowerCase()
      };
    }
    
    // Обработка тегов
    if (parsedTags && parsedTags.length > 0) {
      // Для SQLite используем OR условия для поиска каждого тега
      if (parsedTags.length === 1) {
        where.tags = {
          contains: `"${parsedTags[0]}"`
        };
      } else {
        // Для множественных тегов используем OR с правильной структурой
        // Убираем userId из основного where, так как он будет в каждом OR условии
        delete where.userId;
        where.AND = [
          { userId },
          {
            OR: parsedTags.map(tag => ({
              tags: {
                contains: `"${tag}"`
              }
            }))
          }
        ];
      }
    }

    // Build orderBy clause
    const orderBy: TransactionOrderBy = {};
    orderBy[sortBy] = sortOrder as 'asc' | 'desc';


    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          category: true,
          account: true,
          attachments: true
        }
      }),
      prisma.transaction.count({ where })
    ]);

    const totalPages = Math.ceil(total / take);

    // Parse tags from JSON string to array for each transaction
    const parsedTransactions = transactions.map(parseTransactionTags);

    res.json({
      success: true,
      data: {
        list: parsedTransactions,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages
        }
      }
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Get transaction by ID
router.get('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId
      },
      include: {
        category: true,
        account: true,
        attachments: true
      }
    });

    if (!transaction) {
      res.status(404).json({
        success: false,
        error: 'Transaction not found'
      });
      return;
    }

    res.json({
      success: true,
      data: parseTransactionTags(transaction)
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Create transaction
router.post('/', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
  try {
    const userId = req.user!.id;
    const {
      amount,
      description,
      type,
      categoryId,
      accountId,
      date,
      tags,
      attachmentIds
    } = req.body;

    // Validate required fields
    if (!amount || !description || !type || !categoryId || !accountId || !date) {
      res.status(400).json({
        success: false,
        error: 'All required fields must be provided'
      });
      return;
    }

    const transactionAmount = Number(amount);
    const isIncome = type === 'income';

    // Use transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx) => {
      // Create the transaction
      const transaction = await tx.transaction.create({
        data: {
          amount: transactionAmount,
          description,
          type,
          date: new Date(date),
          tags: tags ? JSON.stringify(tags) : null,
          userId,
          categoryId,
          accountId
        },
        include: {
          category: true,
          account: true,
          attachments: true
        }
      });

      // Update account balance
      const balanceChange = isIncome ? transactionAmount : -transactionAmount;
      await tx.account.update({
        where: { id: accountId },
        data: {
          balance: {
            increment: balanceChange
          }
        }
      });

      // Link attachments to transaction if provided
      if (attachmentIds && attachmentIds.length > 0) {
        await tx.attachment.updateMany({
          where: {
            id: { in: attachmentIds },
            userId: userId
          },
          data: {
            transactionId: transaction.id
          }
        });
      }

      return transaction;
    });

    res.status(201).json({
      success: true,
      data: parseTransactionTags(result),
      message: 'Transaction created successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Update transaction
router.put('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const updateData = req.body;

    // Check if transaction exists and belongs to user
    const existingTransaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!existingTransaction) {
      res.status(404).json({
        success: false,
        error: 'Transaction not found'
      });
      return;
    }

    // Check if amount or type is being changed (affects account balance)
    const isAmountChanging = updateData.amount !== undefined && Number(updateData.amount) !== existingTransaction.amount;
    const isTypeChanging = updateData.type && updateData.type !== existingTransaction.type;
    const isAccountChanging = updateData.accountId && updateData.accountId !== existingTransaction.accountId;
    const needsBalanceUpdate = isAmountChanging || isTypeChanging || isAccountChanging;

    // Use transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx) => {
      // If balance needs to be updated, first revert the old transaction's effect
      if (needsBalanceUpdate) {
        const oldAmount = existingTransaction.amount;
        const oldType = existingTransaction.type;
        const oldAccountId = existingTransaction.accountId;
        const oldIsIncome = oldType === 'income';
        const oldBalanceChange = oldIsIncome ? oldAmount : -oldAmount;

        // Revert old transaction's effect on old account
        await tx.account.update({
          where: { id: oldAccountId },
          data: {
            balance: {
              increment: -oldBalanceChange
            }
          }
        });

        // Apply new transaction's effect
        const newAmount = updateData.amount !== undefined ? Number(updateData.amount) : oldAmount;
        const newType = updateData.type || oldType;
        const newAccountId = updateData.accountId || oldAccountId;
        const newIsIncome = newType === 'income';
        const newBalanceChange = newIsIncome ? newAmount : -newAmount;

        // Only update balance if there's actually a change
        if (newBalanceChange !== oldBalanceChange || newAccountId !== oldAccountId) {
          await tx.account.update({
            where: { id: newAccountId },
            data: {
              balance: {
                increment: newBalanceChange
              }
            }
          });
        }
      }

      // Prepare update data
      const data: Record<string, unknown> = {};
      if (updateData.amount !== undefined) data.amount = Number(updateData.amount);
      if (updateData.description) data.description = updateData.description;
      if (updateData.type) data.type = updateData.type;
      if (updateData.date) data.date = new Date(updateData.date);
      if (updateData.tags) data.tags = JSON.stringify(updateData.tags);
      if (updateData.categoryId) data.categoryId = updateData.categoryId;
      if (updateData.accountId) data.accountId = updateData.accountId;

      // Check if there are any actual changes to update
      const hasChanges = Object.keys(data).length > 0;
      
      let transaction;
      if (hasChanges) {
        transaction = await tx.transaction.update({
          where: { id },
          data,
          include: {
            category: true,
            account: true,
            attachments: true
          }
        });
      } else {
        // No changes, return existing transaction
        transaction = await tx.transaction.findUnique({
          where: { id },
          include: {
            category: true,
            account: true,
            attachments: true
          }
        });
      }

      // Handle attachment updates
      if (updateData.attachmentIds !== undefined) {
        // First, unlink all current attachments
        await tx.attachment.updateMany({
          where: {
            transactionId: id,
            userId: userId
          },
          data: {
            transactionId: null
          }
        });

        // Then link new attachments if provided
        if (updateData.attachmentIds && updateData.attachmentIds.length > 0) {
          await tx.attachment.updateMany({
            where: {
              id: { in: updateData.attachmentIds },
              userId: userId
            },
            data: {
              transactionId: id
            }
          });
        }
      }

      return transaction!;
    });

    res.json({
      success: true,
      data: parseTransactionTags(result),
      message: 'Transaction updated successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

// Delete transaction
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    // Check if transaction exists and belongs to user
    const existingTransaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!existingTransaction) {
      res.status(404).json({
        success: false,
        error: 'Transaction not found'
      });
      return;
    }

    // Use transaction to ensure data consistency
    await prisma.$transaction(async (tx) => {
      // Revert the transaction's effect on account balance
      const amount = existingTransaction.amount;
      const type = existingTransaction.type;
      const accountId = existingTransaction.accountId;
      const isIncome = type === 'income';
      const balanceChange = isIncome ? -amount : amount; // Reverse the original effect

      // Update account balance
      await tx.account.update({
        where: { id: accountId },
        data: {
          balance: {
            increment: balanceChange
          }
        }
      });

      // Delete the transaction
      await tx.transaction.delete({
        where: { id }
      });
    });

    res.json({
      success: true,
      message: 'Transaction deleted successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

export default router;
