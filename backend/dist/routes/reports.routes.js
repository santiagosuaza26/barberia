"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const reports_controller_1 = require("@/controllers/reports.controller");
const router = (0, express_1.Router)();
const reportController = new reports_controller_1.ReportController();
router.get('/dashboard', reportController.getDashboard);
router.get('/appointments', reportController.getAppointments);
router.get('/revenue', reportController.getRevenue);
router.get('/barbers', reportController.getBarbers);
router.get('/inventory', reportController.getInventory);
router.get('/clients', reportController.getClients);
router.post('/generate', reportController.generateReport);
exports.default = router;
//# sourceMappingURL=reports.routes.js.map