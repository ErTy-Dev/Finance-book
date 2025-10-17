import express from 'express';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: Number(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB default
  },
  fileFilter: (req, file, cb) => {
    // Allow common file types
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, documents and PDFs are allowed.'));
    }
  }
});

// Get all attachments
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const { transactionId } = req.query as { transactionId?: string };

    const where: { userId: string; transactionId?: string } = { userId };
    if (transactionId) where.transactionId = transactionId;

    const attachments = await prisma.attachment.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    // Добавляем URL для каждого вложения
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
  } catch (error) {
    next(error);
  }
});

// Get attachment info by ID
router.get('/:id/info', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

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

    // Добавляем URL для доступа к файлу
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
  } catch (error) {
    next(error);
  }
});

// View attachment file
router.get('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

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

    if (!fs.existsSync(attachment.path)) {
      res.status(404).json({
        success: false,
        error: 'File not found on disk'
      });
      return;
    }

    // Устанавливаем правильные заголовки для просмотра файла
    res.setHeader('Content-Type', attachment.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${attachment.originalName}"`);
    
    // Отправляем файл
    res.sendFile(path.resolve(attachment.path));
    return;
  } catch (error) {
    next(error);
  }
});

// Upload attachment
router.post('/upload', authenticateToken, upload.single('file'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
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

    // Добавляем URL для доступа к файлу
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
  } catch (error) {
    next(error);
  }
});

// Download attachment
router.get('/:id/download', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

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

    if (!fs.existsSync(attachment.path)) {
      res.status(404).json({
        success: false,
        error: 'File not found on disk'
      });
      return;
    }

    res.download(attachment.path, attachment.originalName);
    return;
  } catch (error) {
    next(error);
  }
});

// Delete attachment
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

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

    // Delete file from disk
    if (fs.existsSync(attachment.path)) {
      fs.unlinkSync(attachment.path);
    }

    await prisma.attachment.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Attachment deleted successfully'
    });
    return;
  } catch (error) {
    next(error);
  }
});

export default router;
