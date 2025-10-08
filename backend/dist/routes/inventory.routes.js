"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const inventory_controller_1 = require("@/controllers/inventory.controller");
const router = (0, express_1.Router)();
const inventoryController = new inventory_controller_1.InventoryController();
router.get('/', inventoryController.getAll);
router.get('/:id', inventoryController.getById);
router.post('/', inventoryController.create);
router.put('/:id', inventoryController.update);
router.delete('/:id', inventoryController.delete);
router.post('/:id/stock-in', inventoryController.stockIn);
router.post('/:id/stock-out', inventoryController.stockOut);
router.get('/low-stock', inventoryController.getLowStock);
router.get('/movements', inventoryController.getMovements);
exports.default = router;
//# sourceMappingURL=inventory.routes.js.map