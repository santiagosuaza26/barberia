"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("@/controllers/auth.controller");
const validation_middleware_1 = require("@/middleware/validation.middleware");
const joi_schemas_1 = require("@/models/dto/joi-schemas");
const router = (0, express_1.Router)();
const authController = new auth_controller_1.AuthController();
router.post('/login', validation_middleware_1.ValidationMiddleware.validateBody(joi_schemas_1.authSchemas.login), authController.login);
router.post('/register', validation_middleware_1.ValidationMiddleware.validateBody(joi_schemas_1.authSchemas.register), authController.register);
router.post('/logout', authController.logout);
router.post('/refresh-token', validation_middleware_1.ValidationMiddleware.validateBody(joi_schemas_1.authSchemas.refreshToken), authController.refreshToken);
router.post('/forgot-password', validation_middleware_1.ValidationMiddleware.validateBody(joi_schemas_1.authSchemas.forgotPassword), authController.forgotPassword);
router.post('/reset-password', validation_middleware_1.ValidationMiddleware.validateBody(joi_schemas_1.authSchemas.resetPassword), authController.resetPassword);
router.get('/verify-token', authController.verifyToken);
router.post('/change-password', authController.changePassword);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map