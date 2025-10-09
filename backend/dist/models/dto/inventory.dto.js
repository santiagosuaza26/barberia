"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductStatsDto = exports.BulkStockUpdateDto = exports.InventoryFiltersDto = exports.StockOutDto = exports.StockInDto = exports.StockMovementDto = exports.ProductQueryDto = exports.ProductParamsDto = exports.UpdateProductDto = exports.CreateProductDto = exports.MovementType = void 0;
const class_validator_1 = require("class-validator");
var MovementType;
(function (MovementType) {
    MovementType["ENTRADA"] = "ENTRADA";
    MovementType["SALIDA"] = "SALIDA";
    MovementType["AJUSTE"] = "AJUSTE";
})(MovementType || (exports.MovementType = MovementType = {}));
class CreateProductDto {
    name;
    description;
    category;
    sku;
    stock;
    minStock;
    price;
    supplier;
    barcode;
    imageUrl;
    isActive;
}
exports.CreateProductDto = CreateProductDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'El nombre del producto es requerido' }),
    (0, class_validator_1.Min)(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La descripción debe ser texto' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La categoría es requerida' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'El SKU es requerido' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "sku", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El stock debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "stock", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El stock mínimo debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "minStock", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El precio debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "price", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El proveedor debe ser texto' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "supplier", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El código de barras debe ser texto' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "barcode", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La URL de la imagen debe ser texto' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "imageUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'El estado activo debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], CreateProductDto.prototype, "isActive", void 0);
class UpdateProductDto {
    name;
    description;
    category;
    sku;
    stock;
    minStock;
    price;
    supplier;
    barcode;
    imageUrl;
    isActive;
}
exports.UpdateProductDto = UpdateProductDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El nombre del producto debe ser texto' }),
    (0, class_validator_1.Min)(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La descripción debe ser texto' }),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La categoría debe ser texto' }),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El SKU debe ser texto' }),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "sku", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El stock debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], UpdateProductDto.prototype, "stock", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El stock mínimo debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], UpdateProductDto.prototype, "minStock", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El precio debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], UpdateProductDto.prototype, "price", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El proveedor debe ser texto' }),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "supplier", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El código de barras debe ser texto' }),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "barcode", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La URL de la imagen debe ser texto' }),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "imageUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'El estado activo debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], UpdateProductDto.prototype, "isActive", void 0);
class ProductParamsDto {
    id;
}
exports.ProductParamsDto = ProductParamsDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del producto debe ser un UUID válido' }),
    __metadata("design:type", String)
], ProductParamsDto.prototype, "id", void 0);
class ProductQueryDto {
    category;
    isActive;
    lowStock;
    minPrice;
    maxPrice;
    search;
}
exports.ProductQueryDto = ProductQueryDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La categoría debe ser texto' }),
    __metadata("design:type", String)
], ProductQueryDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'El estado activo debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], ProductQueryDto.prototype, "isActive", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir productos con stock bajo' }),
    __metadata("design:type", Boolean)
], ProductQueryDto.prototype, "lowStock", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El precio mínimo debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], ProductQueryDto.prototype, "minPrice", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El precio máximo debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], ProductQueryDto.prototype, "maxPrice", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El término de búsqueda debe ser texto' }),
    __metadata("design:type", String)
], ProductQueryDto.prototype, "search", void 0);
class StockMovementDto {
    type;
    quantity;
    reason;
    appointmentId;
}
exports.StockMovementDto = StockMovementDto;
__decorate([
    (0, class_validator_1.IsEnum)(MovementType, { message: 'El tipo de movimiento debe ser válido' }),
    __metadata("design:type", String)
], StockMovementDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(1, { message: 'La cantidad debe ser mayor a 0' }),
    __metadata("design:type", Number)
], StockMovementDto.prototype, "quantity", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La razón del movimiento es requerida' }),
    (0, class_validator_1.Min)(5, { message: 'La razón debe tener al menos 5 caracteres' }),
    __metadata("design:type", String)
], StockMovementDto.prototype, "reason", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID de la cita debe ser un UUID válido' }),
    __metadata("design:type", String)
], StockMovementDto.prototype, "appointmentId", void 0);
class StockInDto {
    quantity;
    reason;
}
exports.StockInDto = StockInDto;
__decorate([
    (0, class_validator_1.Min)(1, { message: 'La cantidad debe ser mayor a 0' }),
    __metadata("design:type", Number)
], StockInDto.prototype, "quantity", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La razón de entrada es requerida' }),
    (0, class_validator_1.Min)(5, { message: 'La razón debe tener al menos 5 caracteres' }),
    __metadata("design:type", String)
], StockInDto.prototype, "reason", void 0);
class StockOutDto {
    quantity;
    reason;
    appointmentId;
}
exports.StockOutDto = StockOutDto;
__decorate([
    (0, class_validator_1.Min)(1, { message: 'La cantidad debe ser mayor a 0' }),
    __metadata("design:type", Number)
], StockOutDto.prototype, "quantity", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La razón de salida es requerida' }),
    (0, class_validator_1.Min)(5, { message: 'La razón debe tener al menos 5 caracteres' }),
    __metadata("design:type", String)
], StockOutDto.prototype, "reason", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID de la cita debe ser un UUID válido' }),
    __metadata("design:type", String)
], StockOutDto.prototype, "appointmentId", void 0);
class InventoryFiltersDto {
    category;
    isActive;
    lowStock;
    search;
}
exports.InventoryFiltersDto = InventoryFiltersDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La categoría debe ser texto' }),
    __metadata("design:type", String)
], InventoryFiltersDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'El estado activo debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], InventoryFiltersDto.prototype, "isActive", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir productos con stock bajo' }),
    __metadata("design:type", Boolean)
], InventoryFiltersDto.prototype, "lowStock", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El término de búsqueda debe ser texto' }),
    __metadata("design:type", String)
], InventoryFiltersDto.prototype, "search", void 0);
class BulkStockUpdateDto {
    productIds;
    type;
    quantity;
    reason;
}
exports.BulkStockUpdateDto = BulkStockUpdateDto;
__decorate([
    (0, class_validator_1.IsEnum)(MovementType, { message: 'El tipo de movimiento debe ser válido' }),
    __metadata("design:type", String)
], BulkStockUpdateDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.Min)(1, { message: 'La cantidad debe ser mayor a 0' }),
    __metadata("design:type", Number)
], BulkStockUpdateDto.prototype, "quantity", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'La razón es requerida' }),
    (0, class_validator_1.Min)(5, { message: 'La razón debe tener al menos 5 caracteres' }),
    __metadata("design:type", String)
], BulkStockUpdateDto.prototype, "reason", void 0);
class ProductStatsDto {
    category;
    activeOnly;
}
exports.ProductStatsDto = ProductStatsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La categoría debe ser texto' }),
    __metadata("design:type", String)
], ProductStatsDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir solo productos activos' }),
    __metadata("design:type", Boolean)
], ProductStatsDto.prototype, "activeOnly", void 0);
//# sourceMappingURL=inventory.dto.js.map