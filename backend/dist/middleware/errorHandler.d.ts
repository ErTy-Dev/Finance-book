import { Request, Response } from 'express';
export declare const errorHandler: (err: Error & {
    code?: string;
    statusCode?: number;
}, req: Request, res: Response) => void;
//# sourceMappingURL=errorHandler.d.ts.map