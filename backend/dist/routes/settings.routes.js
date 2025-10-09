"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const settings_controller_1 = require("@/controllers/settings.controller");
const router = (0, express_1.Router)();
const settingsController = new settings_controller_1.SettingsController();
router.get('/', settingsController.getSettings);
router.put('/', settingsController.updateAllSettings);
router.get('/business', settingsController.getBusinessSettings);
router.put('/business', settingsController.updateBusinessSettings);
router.get('/emails', settingsController.getEmailSettings);
router.put('/emails', settingsController.updateEmailSettings);
router.post('/backup', settingsController.createBackup);
exports.default = router;
//# sourceMappingURL=settings.routes.js.map