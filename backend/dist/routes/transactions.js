"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const parseTransactionTags = (transaction) => {
    if (transaction.tags) {
        try {
            transaction.tags = JSON.parse(transaction.tags);
        }
        catch {
            transaction.tags = [];
        }
    }
    else {
        transaction.tags = [];
    }
    return transaction;
};
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
router.get('/', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { page = 1, limit = 20, sortBy = 'date', sortOrder = 'desc', type, dateFrom, dateTo, categoryId, accountId, amountMin, amountMax, search, } = req.query;
        const parsedCategoryIds = req.query['categoryIds']
            ? Array.isArray(req.query['categoryIds'])
                ? req.query['categoryIds']
                : [req.query['categoryIds']]
            : undefined;
        const parsedAccountIds = req.query['accountIds']
            ? Array.isArray(req.query['accountIds'])
                ? req.query['accountIds']
                : [req.query['accountIds']]
            : undefined;
        const parsedTags = req.query['tags'] ? (Array.isArray(req.query['tags']) ? req.query['tags'] : [req.query['tags']]) : undefined;
        const skip = (Number(page) - 1) * Number(limit);
        const take = Number(limit);
        console.log('🔍 Transaction filters:', {
            dateFrom,
            dateTo,
            type,
            categoryId,
            accountId,
            search,
            parsedCategoryIds,
            parsedAccountIds,
            parsedTags,
        });
        const where = {
            userId,
        };
        if (type)
            where.type = type;
        if (categoryId) {
            where.categoryId = categoryId;
        }
        else if (parsedCategoryIds && parsedCategoryIds.length > 0) {
            where.categoryId = { in: parsedCategoryIds };
        }
        if (accountId) {
            where.accountId = accountId;
        }
        else if (parsedAccountIds && parsedAccountIds.length > 0) {
            where.accountId = { in: parsedAccountIds };
        }
        if (amountMin !== undefined || amountMax !== undefined) {
            const amountFilter = {};
            if (amountMin !== undefined)
                amountFilter.gte = Number(amountMin);
            if (amountMax !== undefined)
                amountFilter.lte = Number(amountMax);
            where.amount = amountFilter;
        }
        if (dateFrom || dateTo) {
            const dateFilter = {};
            if (dateFrom) {
                const fromDate = new Date(dateFrom);
                fromDate.setHours(0, 0, 0, 0);
                dateFilter.gte = fromDate;
                console.log('📅 DateFrom filter:', fromDate.toISOString());
            }
            if (dateTo) {
                const toDate = new Date(dateTo);
                toDate.setHours(23, 59, 59, 999);
                dateFilter.lte = toDate;
                console.log('📅 DateTo filter:', toDate.toISOString());
            }
            where.date = dateFilter;
            console.log('📅 Final date filter:', dateFilter);
        }
        if (search) {
            where.OR = [{ description: { contains: search } }, { type: { contains: search } }, { tags: { contains: `"${search}"` } }];
        }
        if (parsedTags && parsedTags.length > 0) {
            if (parsedTags.length === 1) {
                where.tags = {
                    contains: `"${parsedTags[0]}"`,
                };
            }
            else {
                delete where.userId;
                where.AND = [
                    { userId },
                    {
                        OR: parsedTags.map(tag => ({
                            tags: {
                                contains: `"${tag}"`,
                            },
                        })),
                    },
                ];
            }
        }
        const orderBy = {};
        orderBy[sortBy] = sortOrder;
        const [transactions, total] = await Promise.all([
            prisma.transaction.findMany({
                where,
                orderBy,
                skip,
                take,
                include: {
                    category: true,
                    account: true,
                    attachments: true,
                },
            }),
            prisma.transaction.count({ where }),
        ]);
        const totalPages = Math.ceil(total / take);
        const parsedTransactions = transactions.map(parseTransactionTags);
        res.json({
            success: true,
            data: {
                list: parsedTransactions,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages,
                },
            },
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.get('/category-stats', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { dateFrom, dateTo, type, currency } = req.query;
        console.log('Category stats request:', { userId, dateFrom, dateTo, type, currency });
        const where = {
            userId,
        };
        if (dateFrom || dateTo) {
            where.date = {};
            if (dateFrom)
                where.date.gte = new Date(dateFrom);
            if (dateTo)
                where.date.lte = new Date(dateTo);
        }
        if (type)
            where.type = type;
        const transactions = await prisma.transaction.findMany({
            where,
            select: {
                amount: true,
                type: true,
                categoryId: true,
                account: {
                    select: { currency: true },
                },
            },
        });
        const targetCurrency = currency || transactions[0]?.account?.currency || 'RUB';
        let exchangeRates = {};
        try {
            const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
            const data = (await response.json());
            exchangeRates = data.rates;
            console.log(`📈 Category stats - Exchange rates fetched for base currency: USD`);
        }
        catch (error) {
            console.warn('Failed to fetch exchange rates, using 1:1 conversion');
            exchangeRates = { RUB: 1, USD: 1, EUR: 1, KGS: 1, KZT: 1, CNY: 1 };
        }
        const categoryTotals = {};
        let totalAmount = 0;
        for (const transaction of transactions) {
            let convertedAmount = transaction.amount;
            if (transaction.account.currency !== targetCurrency) {
                const accountRate = exchangeRates[transaction.account.currency] || 1;
                const targetRate = exchangeRates[targetCurrency] || 1;
                const usdAmount = transaction.amount / accountRate;
                convertedAmount = usdAmount * targetRate;
            }
            const categoryId = transaction.categoryId;
            if (!categoryTotals[categoryId]) {
                categoryTotals[categoryId] = { amount: 0, count: 0 };
            }
            categoryTotals[categoryId].amount += convertedAmount;
            categoryTotals[categoryId].count += 1;
            totalAmount += convertedAmount;
        }
        const statsWithDetails = await Promise.all(Object.entries(categoryTotals).map(async ([categoryId, totals]) => {
            const category = await prisma.category.findUnique({
                where: { id: categoryId },
            });
            const amount = totals.amount;
            const percentage = totalAmount > 0 ? (amount / totalAmount) * 100 : 0;
            return {
                categoryId,
                categoryName: category?.name || 'Неизвестная категория',
                color: category?.color || '#3B82F6',
                totalAmount: amount,
                transactionCount: totals.count,
                percentage: Math.round(percentage * 100) / 100,
                currency: targetCurrency,
            };
        }));
        res.json({
            success: true,
            data: statsWithDetails,
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.get('/monthly-stats', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { year, currency } = req.query;
        const targetYear = year ? parseInt(year) : new Date().getFullYear();
        console.log('Monthly stats request:', { userId, year, targetYear, currency });
        const transactions = await prisma.transaction.findMany({
            where: {
                userId,
                date: {
                    gte: new Date(`${targetYear}-01-01`),
                    lt: new Date(`${targetYear + 1}-01-01`),
                },
            },
            select: {
                amount: true,
                type: true,
                date: true,
                account: {
                    select: {
                        currency: true,
                    },
                },
            },
        });
        const targetCurrency = currency || transactions[0]?.account?.currency || 'RUB';
        let exchangeRates = {};
        try {
            const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
            const data = (await response.json());
            exchangeRates = data.rates;
            console.log(`📈 Monthly stats - Exchange rates fetched for base currency: USD`);
        }
        catch (error) {
            console.warn('Failed to fetch exchange rates, using 1:1 conversion');
            exchangeRates = { RUB: 1, USD: 1, EUR: 1, KGS: 1, KZT: 1, CNY: 1 };
        }
        const monthlyData = Array.from({ length: 12 }, (_, i) => {
            const month = i + 1;
            const monthTransactions = transactions.filter(t => new Date(t.date).getMonth() + 1 === month);
            let income = 0;
            let expense = 0;
            for (const transaction of monthTransactions) {
                let convertedAmount = transaction.amount;
                if (transaction.account.currency !== targetCurrency) {
                    const accountRate = exchangeRates[transaction.account.currency] || 1;
                    const targetRate = exchangeRates[targetCurrency] || 1;
                    const usdAmount = transaction.amount / accountRate;
                    convertedAmount = usdAmount * targetRate;
                }
                if (transaction.type === 'income') {
                    income += convertedAmount;
                }
                else if (transaction.type === 'expense') {
                    expense += Math.abs(convertedAmount);
                }
            }
            const balance = income - expense;
            return {
                month,
                monthName: new Date(targetYear, i, 1).toLocaleString('ru-RU', { month: 'long' }),
                income,
                expense,
                balance,
                transactionCount: monthTransactions.length,
                currency: targetCurrency,
            };
        });
        res.json({
            success: true,
            data: monthlyData,
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.get('/stats', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { dateFrom, dateTo, currency } = req.query;
        const dateFilter = {};
        if (dateFrom) {
            dateFilter.gte = new Date(dateFrom);
        }
        else if (dateTo) {
            dateFilter.lte = new Date(dateTo);
        }
        else {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
            dateFilter.gte = startOfMonth;
            dateFilter.lte = endOfMonth;
        }
        const accounts = await prisma.account.findMany({
            where: { userId },
            select: { balance: true, currency: true },
        });
        const targetCurrency = currency || accounts[0]?.currency || 'RUB';
        console.log('📊 Stats request:', {
            userId,
            requestedCurrency: currency,
            targetCurrency,
            accountsCount: accounts.length,
            accountsCurrencies: accounts.map(a => a.currency),
        });
        let exchangeRates = {};
        try {
            console.log(`🔄 Fetching exchange rates for base currency: USD`);
            const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
            const data = (await response.json());
            exchangeRates = data.rates;
            console.log(`📈 Exchange rates fetched for base currency: USD`);
            console.log(`📊 Key rates: RUB=${exchangeRates.RUB}, EUR=${exchangeRates.EUR}, KGS=${exchangeRates.KGS}, KZT=${exchangeRates.KZT}`);
            console.log(`📊 Target currency rate: ${targetCurrency}=${exchangeRates[targetCurrency]}`);
        }
        catch (error) {
            console.warn('Failed to fetch exchange rates, using 1:1 conversion');
            exchangeRates = { RUB: 1, USD: 1, EUR: 1, KGS: 1, KZT: 1, CNY: 1 };
        }
        let totalBalance = 0;
        for (const account of accounts) {
            if (account.currency === targetCurrency) {
                console.log(`💰 Account ${account.currency}: ${account.balance} (no conversion needed)`);
                totalBalance += account.balance;
            }
            else {
                const accountRate = exchangeRates[account.currency] || 1;
                const targetRate = exchangeRates[targetCurrency] || 1;
                const usdAmount = account.balance / accountRate;
                const targetAmount = usdAmount * targetRate;
                console.log(`💰 Account ${account.currency}: ${account.balance} -> ${targetAmount} ${targetCurrency} (converted via USD)`);
                console.log(`   Rates: ${account.currency}=${accountRate}, ${targetCurrency}=${targetRate}`);
                totalBalance += targetAmount;
            }
        }
        const whereClause = { userId };
        if (Object.keys(dateFilter).length > 0) {
            whereClause.date = dateFilter;
        }
        const transactions = await prisma.transaction.findMany({
            where: whereClause,
            select: {
                amount: true,
                type: true,
                account: {
                    select: { currency: true },
                },
            },
        });
        let totalIncome = 0;
        let totalExpense = 0;
        let incomeCount = 0;
        let expenseCount = 0;
        for (const transaction of transactions) {
            let convertedAmount = transaction.amount;
            if (transaction.account.currency !== targetCurrency) {
                const accountRate = exchangeRates[transaction.account.currency] || 1;
                const targetRate = exchangeRates[targetCurrency] || 1;
                const usdAmount = transaction.amount / accountRate;
                convertedAmount = usdAmount * targetRate;
                console.log(`💳 Transaction ${transaction.account.currency}: ${transaction.amount} -> ${convertedAmount} ${targetCurrency} (converted via USD)`);
            }
            else {
                console.log(`💳 Transaction ${transaction.account.currency}: ${transaction.amount} (no conversion needed)`);
            }
            if (transaction.type === 'income') {
                totalIncome += convertedAmount;
                incomeCount++;
            }
            else if (transaction.type === 'expense') {
                totalExpense += Math.abs(convertedAmount);
                expenseCount++;
            }
        }
        const result = {
            balance: totalBalance,
            totalIncome,
            totalExpense,
            incomeCount,
            expenseCount,
            netIncome: totalIncome - totalExpense,
            currency: targetCurrency,
        };
        console.log('📊 Stats result:', result);
        res.json({
            success: true,
            data: result,
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.get('/:id', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const transaction = await prisma.transaction.findFirst({
            where: {
                id,
                userId,
            },
            include: {
                category: true,
                account: true,
                attachments: true,
            },
        });
        if (!transaction) {
            res.status(404).json({
                success: false,
                error: 'Transaction not found',
            });
            return;
        }
        res.json({
            success: true,
            data: parseTransactionTags(transaction),
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.post('/', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { amount, description, type, categoryId, accountId, date, tags, attachmentIds } = req.body;
        if (!amount || !description || !type || !categoryId || !accountId || !date) {
            res.status(400).json({
                success: false,
                error: 'All required fields must be provided',
            });
            return;
        }
        const transactionAmount = Number(amount);
        const isIncome = type === 'income';
        const result = await prisma.$transaction(async (tx) => {
            const transaction = await tx.transaction.create({
                data: {
                    amount: transactionAmount,
                    description,
                    type,
                    date: new Date(date),
                    tags: tags ? JSON.stringify(tags) : null,
                    userId,
                    categoryId,
                    accountId,
                },
                include: {
                    category: true,
                    account: true,
                    attachments: true,
                },
            });
            const balanceChange = isIncome ? transactionAmount : -transactionAmount;
            await tx.account.update({
                where: { id: accountId },
                data: {
                    balance: {
                        increment: balanceChange,
                    },
                },
            });
            if (attachmentIds && attachmentIds.length > 0) {
                await tx.attachment.updateMany({
                    where: {
                        id: { in: attachmentIds },
                        userId: userId,
                    },
                    data: {
                        transactionId: transaction.id,
                    },
                });
            }
            return transaction;
        });
        res.status(201).json({
            success: true,
            data: parseTransactionTags(result),
            message: 'Transaction created successfully',
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.put('/:id', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const updateData = req.body;
        const existingTransaction = await prisma.transaction.findFirst({
            where: {
                id,
                userId,
            },
        });
        if (!existingTransaction) {
            res.status(404).json({
                success: false,
                error: 'Transaction not found',
            });
            return;
        }
        const isAmountChanging = updateData.amount !== undefined && Number(updateData.amount) !== existingTransaction.amount;
        const isTypeChanging = updateData.type && updateData.type !== existingTransaction.type;
        const isAccountChanging = updateData.accountId && updateData.accountId !== existingTransaction.accountId;
        const needsBalanceUpdate = isAmountChanging || isTypeChanging || isAccountChanging;
        const result = await prisma.$transaction(async (tx) => {
            if (needsBalanceUpdate) {
                const oldAmount = existingTransaction.amount;
                const oldType = existingTransaction.type;
                const oldAccountId = existingTransaction.accountId;
                const oldIsIncome = oldType === 'income';
                const oldBalanceChange = oldIsIncome ? oldAmount : -oldAmount;
                await tx.account.update({
                    where: { id: oldAccountId },
                    data: {
                        balance: {
                            increment: -oldBalanceChange,
                        },
                    },
                });
                const newAmount = updateData.amount !== undefined ? Number(updateData.amount) : oldAmount;
                const newType = updateData.type || oldType;
                const newAccountId = updateData.accountId || oldAccountId;
                const newIsIncome = newType === 'income';
                const newBalanceChange = newIsIncome ? newAmount : -newAmount;
                if (newBalanceChange !== oldBalanceChange || newAccountId !== oldAccountId) {
                    await tx.account.update({
                        where: { id: newAccountId },
                        data: {
                            balance: {
                                increment: newBalanceChange,
                            },
                        },
                    });
                }
            }
            const data = {};
            if (updateData.amount !== undefined)
                data.amount = Number(updateData.amount);
            if (updateData.description)
                data.description = updateData.description;
            if (updateData.type)
                data.type = updateData.type;
            if (updateData.date)
                data.date = new Date(updateData.date);
            if (updateData.tags)
                data.tags = JSON.stringify(updateData.tags);
            if (updateData.categoryId)
                data.categoryId = updateData.categoryId;
            if (updateData.accountId)
                data.accountId = updateData.accountId;
            const hasChanges = Object.keys(data).length > 0;
            let transaction;
            if (hasChanges) {
                transaction = await tx.transaction.update({
                    where: { id },
                    data,
                    include: {
                        category: true,
                        account: true,
                        attachments: true,
                    },
                });
            }
            else {
                transaction = await tx.transaction.findUnique({
                    where: { id },
                    include: {
                        category: true,
                        account: true,
                        attachments: true,
                    },
                });
            }
            if (updateData.attachmentIds !== undefined) {
                await tx.attachment.updateMany({
                    where: {
                        transactionId: id,
                        userId: userId,
                    },
                    data: {
                        transactionId: null,
                    },
                });
                if (updateData.attachmentIds && updateData.attachmentIds.length > 0) {
                    await tx.attachment.updateMany({
                        where: {
                            id: { in: updateData.attachmentIds },
                            userId: userId,
                        },
                        data: {
                            transactionId: id,
                        },
                    });
                }
            }
            return transaction;
        });
        res.json({
            success: true,
            data: parseTransactionTags(result),
            message: 'Transaction updated successfully',
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.delete('/:id', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const existingTransaction = await prisma.transaction.findFirst({
            where: {
                id,
                userId,
            },
        });
        if (!existingTransaction) {
            res.status(404).json({
                success: false,
                error: 'Transaction not found',
            });
            return;
        }
        await prisma.$transaction(async (tx) => {
            const amount = existingTransaction.amount;
            const type = existingTransaction.type;
            const accountId = existingTransaction.accountId;
            const isIncome = type === 'income';
            const balanceChange = isIncome ? -amount : amount;
            await tx.account.update({
                where: { id: accountId },
                data: {
                    balance: {
                        increment: balanceChange,
                    },
                },
            });
            await tx.transaction.delete({
                where: { id },
            });
        });
        res.json({
            success: true,
            message: 'Transaction deleted successfully',
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=transactions.js.map