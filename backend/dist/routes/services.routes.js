"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const services_controller_1 = require("@/controllers/services.controller");
const router = (0, express_1.Router)();
const serviceController = new services_controller_1.ServiceController();
router.get('/', serviceController.getAll);
router.get('/:id', serviceController.getById);
router.post('/', serviceController.create);
router.put('/:id', serviceController.update);
router.delete('/:id', serviceController.delete);
router.get('/categories', serviceController.getCategories);
exports.default = router;
//# sourceMappingURL=services.routes.js.map