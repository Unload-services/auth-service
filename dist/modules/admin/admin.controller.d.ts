import { Request, Response } from 'express';
export declare function getAdminProfileHandler(req: Request, res: Response): Promise<void>;
export declare function createAdminHandler(req: Request, res: Response): Promise<void>;
export declare function listUsersHandler(req: Request, res: Response): Promise<void>;
export declare function updateUserStatusHandler(req: Request, res: Response): Promise<void>;
export declare function listPendingDriversHandler(_req: Request, res: Response): Promise<void>;
export declare function verifyDriverHandler(req: Request, res: Response): Promise<void>;
export declare function listAuditLogsHandler(req: Request, res: Response): Promise<void>;
