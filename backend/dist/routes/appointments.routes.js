"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const appointments_controller_1 = require("@/controllers/appointments.controller");
const router = (0, express_1.Router)();
const appointmentController = new appointments_controller_1.AppointmentController();
router.get('/', appointmentController.getAll);
router.get('/:id', appointmentController.getById);
router.post('/', appointmentController.create);
router.put('/:id', appointmentController.update);
router.delete('/:id', appointmentController.delete);
router.get('/barber/:barberId', appointmentController.getByBarber);
router.get('/client/:clientId', appointmentController.getByClient);
router.post('/:id/confirm', appointmentController.confirm);
router.post('/:id/cancel', appointmentController.cancel);
router.post('/:id/reschedule', appointmentController.reschedule);
exports.default = router;
//# sourceMappingURL=appointments.routes.js.map