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
        const { type, top } = req.query;
        const where = { userId };
        if (type)
            where.type = type;
        if (top === 'true')
            where.parentId = null;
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
    }
    catch (error) {
        next(error);
    }
});
router.get('/:id', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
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
    }
    catch (error) {
        next(error);
    }
});
router.post('/', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { name, description, type, parentId, color, icon, isActive } = req.body;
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
    }
    catch (error) {
        next(error);
    }
});
router.delete('/:id', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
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
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=categories.js.map