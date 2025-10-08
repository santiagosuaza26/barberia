import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@/models/enums/user-role.enum';
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email: string;
                role: UserRole;
                firstName: string;
                lastName: string;
            };
        }
    }
}
export declare class AuthMiddleware {
    static authenticate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    static optionalAuth: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    static resourceOwnerOrAdmin: (resourceUserIdField?: string) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
    static extractUserFromToken: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
//# sourceMappingURL=auth.middleware.d.ts.map