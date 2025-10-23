"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = process.env.UPLOAD_PATH || './uploads';
        if (!fs_1.default.existsSync(uploadPath)) {
            fs_1.default.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path_1.default.extname(file.originalname));
    }
});
const upload = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: Number(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx|txt/;
        const extname = allowedTypes.test(path_1.default.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        }
        else {
            cb(new Error('Invalid file type. Only images, documents and PDFs are allowed.'));
        }
    }
});
router.get('/', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { transactionId } = req.query;
        const where = { userId };
        if (transactionId)
            where.transactionId = transactionId;
        const attachments = await prisma.attachment.findMany({
            where,
            orderBy: { createdAt: 'desc' }
        });
        const attachmentsWithUrls = attachments.map(attachment => ({
            ...attachment,
            url: `/api/attachments/${attachment.id}`,
            downloadUrl: `/api/attachments/${attachment.id}/download`
        }));
        res.json({
            success: true,
            data: attachmentsWithUrls
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.get('/:id/info', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const attachment = await prisma.attachment.findFirst({
            where: {
                id,
                userId
            }
        });
        if (!attachment) {
            res.status(404).json({
                success: false,
                error: 'Attachment not found'
            });
            return;
        }
        const attachmentWithUrl = {
            ...attachment,
            url: `/api/attachments/${attachment.id}`,
            downloadUrl: `/api/attachments/${attachment.id}/download`
        };
        res.json({
            success: true,
            data: attachmentWithUrl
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
        const attachment = await prisma.attachment.findFirst({
            where: {
                id,
                userId
            }
        });
        if (!attachment) {
            res.status(404).json({
                success: false,
                error: 'Attachment not found'
            });
            return;
        }
        if (!fs_1.default.existsSync(attachment.path)) {
            res.status(404).json({
                success: false,
                error: 'File not found on disk'
            });
            return;
        }
        res.setHeader('Content-Type', attachment.mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${attachment.originalName}"`);
        res.sendFile(path_1.default.resolve(attachment.path));
        return;
    }
    catch (error) {
        next(error);
    }
});
router.post('/upload', auth_1.authenticateToken, upload.single('file'), async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { transactionId, category } = req.body;
        if (!req.file) {
            res.status(400).json({
                success: false,
                error: 'No file uploaded'
            });
            return;
        }
        const attachment = await prisma.attachment.create({
            data: {
                filename: req.file.filename,
                originalName: req.file.originalname,
                mimeType: req.file.mimetype,
                size: req.file.size,
                path: req.file.path,
                category: category || 'receipt',
                userId,
                transactionId: transactionId || null
            }
        });
        const attachmentWithUrl = {
            ...attachment,
            url: `/api/attachments/${attachment.id}`,
            downloadUrl: `/api/attachments/${attachment.id}/download`
        };
        res.status(201).json({
            success: true,
            data: attachmentWithUrl,
            message: 'File uploaded successfully'
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
router.get('/:id/download', auth_1.authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const attachment = await prisma.attachment.findFirst({
            where: {
                id,
                userId
            }
        });
        if (!attachment) {
            res.status(404).json({
                success: false,
                error: 'Attachment not found'
            });
            return;
        }
        if (!fs_1.default.existsSync(attachment.path)) {
            res.status(404).json({
                success: false,
                error: 'File not found on disk'
            });
            return;
        }
        res.download(attachment.path, attachment.originalName);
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
        const attachment = await prisma.attachment.findFirst({
            where: {
                id,
                userId
            }
        });
        if (!attachment) {
            res.status(404).json({
                success: false,
                error: 'Attachment not found'
            });
            return;
        }
        if (fs_1.default.existsSync(attachment.path)) {
            fs_1.default.unlinkSync(attachment.path);
        }
        await prisma.attachment.delete({
            where: { id }
        });
        res.json({
            success: true,
            message: 'Attachment deleted successfully'
        });
        return;
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=attachments.js.map