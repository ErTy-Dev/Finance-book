"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const axios_1 = __importDefault(require("axios"));
const auth_1 = require("../middleware/auth");
const client_1 = require("@prisma/client");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
router.use(auth_1.authenticateToken);
const EXCHANGE_API_BASE = 'https://api.exchangerate-api.com/v4/latest';
const FALLBACK_API_BASE = 'https://api.fxratesapi.com/latest';
let currencyCache = null;
router.get('/rates', async (req, res) => {
    try {
        const { base = 'RUB' } = req.query;
        let ratesData;
        try {
            const response = await axios_1.default.get(`${EXCHANGE_API_BASE}/${base}`, {
                timeout: 10000,
            });
            console.log(response.data);
            ratesData = response.data;
        }
        catch (error) {
            console.log('Primary API failed, trying fallback...');
            try {
                const response = await axios_1.default.get(`${FALLBACK_API_BASE}`, {
                    timeout: 10000,
                    params: { base },
                });
                ratesData = response.data;
            }
            catch (fallbackError) {
                console.error('Both APIs failed:', fallbackError);
            }
        }
        currencyCache = {
            data: ratesData,
            timestamp: Date.now(),
        };
        return res.json({
            success: true,
            data: {
                base: ratesData.base,
                date: ratesData.date,
                rates: ratesData.rates,
            },
        });
    }
    catch (error) {
        console.error('Currency rates error:', error);
        return res.status(500).json({
            success: false,
            error: 'Failed to fetch currency rates',
        });
    }
});
router.post('/convert', auth_1.authenticateToken, async (req, res) => {
    try {
        const { accountId, amount, fromCurrency, toCurrency } = req.body;
        const userId = req.user?.id;
        if (!accountId || !amount || !fromCurrency || !toCurrency) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields',
            });
        }
        if (amount <= 0) {
            return res.status(400).json({
                success: false,
                error: 'Amount must be greater than 0',
            });
        }
        const account = await prisma.account.findFirst({
            where: {
                id: accountId,
                userId: userId,
            },
        });
        if (!account) {
            return res.status(404).json({
                success: false,
                error: 'Account not found or access denied',
            });
        }
        if (account.balance < amount) {
            return res.status(400).json({
                success: false,
                error: 'Insufficient funds',
            });
        }
        let rate;
        try {
            const response = await axios_1.default.get(`${EXCHANGE_API_BASE}/${fromCurrency}`, {
                timeout: 10000,
            });
            const rates = response.data.rates;
            rate = rates[toCurrency];
            if (!rate) {
                return res.status(400).json({
                    success: false,
                    error: 'Currency not supported',
                });
            }
        }
        catch (apiError) {
            console.error('Currency API error:', apiError);
            return res.status(500).json({
                success: false,
                error: 'Failed to fetch exchange rates',
            });
        }
        const convertedAmount = amount * rate;
        let result;
        try {
            result = await prisma.$transaction(async (tx) => {
                const updatedAccount = await tx.account.update({
                    where: { id: accountId },
                    data: {
                        balance: account.balance - amount + convertedAmount,
                        currency: toCurrency,
                    },
                });
                let currencyCategory = await tx.category.findFirst({
                    where: {
                        name: 'Конвертация валют',
                        userId: userId,
                    },
                });
                if (!currencyCategory) {
                    currencyCategory = await tx.category.create({
                        data: {
                            name: 'Конвертация валют',
                            userId: userId,
                            parentId: null,
                            type: 'expense',
                        },
                    });
                }
                const transaction = await tx.transaction.create({
                    data: {
                        userId: userId,
                        accountId: accountId,
                        categoryId: currencyCategory.id,
                        amount: convertedAmount - amount,
                        description: `Конвертация валют: ${amount} ${fromCurrency} → ${convertedAmount.toFixed(2)} ${toCurrency} (валюта счета изменена на ${toCurrency})`,
                        type: convertedAmount > amount ? 'income' : 'expense',
                        date: new Date(),
                    },
                });
                return {
                    account: updatedAccount,
                    transaction,
                };
            });
        }
        catch (transactionError) {
            console.error('Database transaction error:', transactionError);
            return res.status(500).json({
                success: false,
                error: 'Failed to process currency conversion',
            });
        }
        return res.json({
            success: true,
            data: {
                accountId,
                fromCurrency,
                toCurrency,
                amount,
                convertedAmount,
                rate,
                timestamp: new Date().toISOString(),
                status: 'completed',
                newBalance: result.account.balance,
            },
        });
    }
    catch (error) {
        console.error('Currency conversion error:', error);
        return res.status(500).json({
            success: false,
            error: 'Failed to convert currency',
        });
    }
});
exports.default = router;
//# sourceMappingURL=currency.js.map