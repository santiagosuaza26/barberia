"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const payments_controller_1 = require("@/controllers/payments.controller");
const router = (0, express_1.Router)();
const paymentController = new payments_controller_1.PaymentController();
router.get('/', paymentController.getAll);
router.get('/:id', paymentController.getById);
router.post('/', paymentController.create);
router.put('/:id', paymentController.update);
router.get('/invoices', paymentController.getInvoices);
router.get('/invoices/:id', paymentController.getInvoiceById);
router.post('/invoices', paymentController.createInvoice);
router.get('/invoices/:id/pdf', paymentController.generateInvoicePDF);
exports.default = router;
//# sourceMappingURL=payments.routes.js.map