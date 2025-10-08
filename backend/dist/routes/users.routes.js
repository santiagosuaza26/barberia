"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const users_controller_1 = require("@/controllers/users.controller");
const router = (0, express_1.Router)();
const userController = new users_controller_1.UserController();
router.get('/', userController.getAll);
router.get('/:id', userController.getById);
router.post('/', userController.create);
router.put('/:id', userController.update);
router.delete('/:id', userController.delete);
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.get('/:id/appointments', userController.getUserAppointments);
exports.default = router;
//# sourceMappingURL=users.routes.js.map