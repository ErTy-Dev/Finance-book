"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
router.get('/', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { page = 1, limit = 50, type, search, } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const take = Number(limit);
        const where = {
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
    }
    catch (error) {
        next(error);
    }
});
router.post('/', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { type, title, details, meta } = req.body;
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
    }
    catch (error) {
        next(error);
    }
});
router.delete('/:id', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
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
    }
    catch (error) {
        next(error);
    }
});
router.delete('/', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        await prisma.history.deleteMany({
            where: { userId },
        });
        res.json({
            success: true,
            message: 'All history entries cleared successfully',
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=history.js.map