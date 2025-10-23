"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const errorHandler = (err, req, res) => {
    console.error('Error:', err);
    if (err.code === 'P2002') {
        res.status(400).json({
            success: false,
            error: 'Duplicate entry. This record already exists.'
        });
        return;
    }
    if (err.code === 'P2025') {
        res.status(404).json({
            success: false,
            error: 'Record not found.'
        });
        return;
    }
    if (err.name === 'JsonWebTokenError') {
        res.status(401).json({
            success: false,
            error: 'Invalid token'
        });
        return;
    }
    if (err.name === 'TokenExpiredError') {
        res.status(401).json({
            success: false,
            error: 'Token expired'
        });
        return;
    }
    if (err.name === 'ValidationError') {
        res.status(400).json({
            success: false,
            error: err.message
        });
        return;
    }
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';
    res.status(statusCode).json({
        success: false,
        error: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
    return;
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=errorHandler.js.map