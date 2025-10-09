import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@/models/enums/user-role.enum';
export declare class RoleMiddleware {
    static requireRole: (...allowedRoles: UserRole[]) => (req: Request, res: Response, next: NextFunction) => void;
    static requireAdmin: (req: Request, res: Response, next: NextFunction) => void;
    static requireSuperAdmin: (req: Request, res: Response, next: NextFunction) => void;
    static requireBarberOrAdmin: (req: Request, res: Response, next: NextFunction) => void;
    static requireAnyRole: (req: Request, res: Response, next: NextFunction) => void;
    static requireMinimumRole: (minimumRole: UserRole) => (req: Request, res: Response, next: NextFunction) => void;
    static canAccessResource: (resourceOwnerIdField?: string) => (req: Request, res: Response, next: NextFunction) => void;
    static canPerformAction: (action: string, resourceType: string) => (req: Request, res: Response, next: NextFunction) => void;
    static canUpdateRole: (req: Request, res: Response, next: NextFunction) => void;
}
//# sourceMappingURL=role.middleware.d.ts.map