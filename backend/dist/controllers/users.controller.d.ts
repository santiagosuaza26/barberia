import { Request, Response, NextFunction } from 'express';
export declare class UserController {
    private userService;
    constructor();
    getAll: (req: Request, res: Response, next: NextFunction) => void;
    getById: (req: Request, res: Response, next: NextFunction) => void;
    create: (req: Request, res: Response, next: NextFunction) => void;
    update: (req: Request, res: Response, next: NextFunction) => void;
    delete: (req: Request, res: Response, next: NextFunction) => void;
    getProfile: (req: Request, res: Response, next: NextFunction) => void;
    updateProfile: (req: Request, res: Response, next: NextFunction) => void;
    getUserAppointments: (req: Request, res: Response, next: NextFunction) => void;
    changeUserRole: (req: Request, res: Response, next: NextFunction) => void;
    changeUserStatus: (req: Request, res: Response, next: NextFunction) => void;
    getUserStats: (req: Request, res: Response, next: NextFunction) => void;
    bulkUpdateStatus: (req: Request, res: Response, next: NextFunction) => void;
    searchUsers: (req: Request, res: Response, next: NextFunction) => void;
    getUsersByRole: (req: Request, res: Response, next: NextFunction) => void;
    getActiveBarbers: (req: Request, res: Response, next: NextFunction) => void;
    getActiveClients: (req: Request, res: Response, next: NextFunction) => void;
}
//# sourceMappingURL=users.controller.d.ts.map