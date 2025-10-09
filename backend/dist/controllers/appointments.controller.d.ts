import { Request, Response, NextFunction } from 'express';
export declare class AppointmentController {
    private appointmentService;
    constructor();
    getAll: (req: Request, res: Response, next: NextFunction) => void;
    getById: (req: Request, res: Response, next: NextFunction) => void;
    create: (req: Request, res: Response, next: NextFunction) => void;
    update: (req: Request, res: Response, next: NextFunction) => void;
    delete: (req: Request, res: Response, next: NextFunction) => void;
    confirm: (req: Request, res: Response, next: NextFunction) => void;
    cancel: (req: Request, res: Response, next: NextFunction) => void;
    reschedule: (req: Request, res: Response, next: NextFunction) => void;
    getByBarber: (req: Request, res: Response, next: NextFunction) => void;
    getByClient: (req: Request, res: Response, next: NextFunction) => void;
    getStats: (req: Request, res: Response, next: NextFunction) => void;
    getToday: (req: Request, res: Response, next: NextFunction) => void;
    getUpcoming: (req: Request, res: Response, next: NextFunction) => void;
    getPending: (req: Request, res: Response, next: NextFunction) => void;
    startAppointment: (req: Request, res: Response, next: NextFunction) => void;
    completeAppointment: (req: Request, res: Response, next: NextFunction) => void;
    getAvailableSlots: (req: Request, res: Response, next: NextFunction) => void;
    bulkUpdateStatus: (req: Request, res: Response, next: NextFunction) => void;
    getMyAppointments: (req: Request, res: Response, next: NextFunction) => void;
    getClientHistory: (req: Request, res: Response, next: NextFunction) => void;
    getBarberSchedule: (req: Request, res: Response, next: NextFunction) => void;
}
//# sourceMappingURL=appointments.controller.d.ts.map