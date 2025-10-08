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
exports.ServiceStatsDto = exports.BulkUpdateServicesDto = exports.ServiceQueryDto = exports.ServiceParamsDto = exports.UpdateServiceDto = exports.CreateServiceDto = void 0;
const class_validator_1 = require("class-validator");
const service_category_enum_1 = require("@/models/enums/service-category.enum");
class CreateServiceDto {
    name;
    description;
    category;
    duration;
    price;
    isActive;
    imageUrl;
    features;
}
exports.CreateServiceDto = CreateServiceDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'El nombre del servicio es requerido' }),
    (0, class_validator_1.Min)(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
    __metadata("design:type", String)
], CreateServiceDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La descripción debe ser texto' }),
    __metadata("design:type", String)
], CreateServiceDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(service_category_enum_1.ServiceCategory, { message: 'La categoría debe ser válida' }),
    __metadata("design:type", String)
], CreateServiceDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(15, { message: 'La duración debe ser al menos 15 minutos' }),
    __metadata("design:type", Number)
], CreateServiceDto.prototype, "duration", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El precio debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], CreateServiceDto.prototype, "price", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'El estado activo debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], CreateServiceDto.prototype, "isActive", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La URL de la imagen debe ser texto' }),
    __metadata("design:type", String)
], CreateServiceDto.prototype, "imageUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)({ message: 'Las características deben ser un arreglo' }),
    (0, class_validator_1.IsString)({ each: true, message: 'Cada característica debe ser texto' }),
    __metadata("design:type", Array)
], CreateServiceDto.prototype, "features", void 0);
class UpdateServiceDto {
    name;
    description;
    category;
    duration;
    price;
    isActive;
    imageUrl;
    features;
}
exports.UpdateServiceDto = UpdateServiceDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El nombre del servicio debe ser texto' }),
    (0, class_validator_1.Min)(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
    __metadata("design:type", String)
], UpdateServiceDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La descripción debe ser texto' }),
    __metadata("design:type", String)
], UpdateServiceDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(service_category_enum_1.ServiceCategory, { message: 'La categoría debe ser válida' }),
    __metadata("design:type", String)
], UpdateServiceDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(15, { message: 'La duración debe ser al menos 15 minutos' }),
    __metadata("design:type", Number)
], UpdateServiceDto.prototype, "duration", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El precio debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], UpdateServiceDto.prototype, "price", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'El estado activo debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], UpdateServiceDto.prototype, "isActive", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La URL de la imagen debe ser texto' }),
    __metadata("design:type", String)
], UpdateServiceDto.prototype, "imageUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)({ message: 'Las características deben ser un arreglo' }),
    (0, class_validator_1.IsString)({ each: true, message: 'Cada característica debe ser texto' }),
    __metadata("design:type", Array)
], UpdateServiceDto.prototype, "features", void 0);
class ServiceParamsDto {
    id;
}
exports.ServiceParamsDto = ServiceParamsDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del servicio debe ser un UUID válido' }),
    __metadata("design:type", String)
], ServiceParamsDto.prototype, "id", void 0);
class ServiceQueryDto {
    category;
    isActive;
    minPrice;
    maxPrice;
    minDuration;
    maxDuration;
}
exports.ServiceQueryDto = ServiceQueryDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(service_category_enum_1.ServiceCategory, { message: 'La categoría debe ser válida' }),
    __metadata("design:type", String)
], ServiceQueryDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'El estado activo debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], ServiceQueryDto.prototype, "isActive", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El precio mínimo debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], ServiceQueryDto.prototype, "minPrice", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El precio máximo debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], ServiceQueryDto.prototype, "maxPrice", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(15, { message: 'La duración mínima debe ser al menos 15 minutos' }),
    __metadata("design:type", Number)
], ServiceQueryDto.prototype, "minDuration", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(15, { message: 'La duración máxima debe ser al menos 15 minutos' }),
    __metadata("design:type", Number)
], ServiceQueryDto.prototype, "maxDuration", void 0);
class BulkUpdateServicesDto {
    serviceIds;
    category;
    isActive;
    price;
}
exports.BulkUpdateServicesDto = BulkUpdateServicesDto;
__decorate([
    (0, class_validator_1.IsArray)({ message: 'Los IDs deben ser un arreglo' }),
    (0, class_validator_1.IsUUID)('4', { each: true, message: 'Cada ID debe ser un UUID válido' }),
    __metadata("design:type", Array)
], BulkUpdateServicesDto.prototype, "serviceIds", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(service_category_enum_1.ServiceCategory, { message: 'La categoría debe ser válida' }),
    __metadata("design:type", String)
], BulkUpdateServicesDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'El estado activo debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], BulkUpdateServicesDto.prototype, "isActive", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'El precio debe ser mayor o igual a 0' }),
    __metadata("design:type", Number)
], BulkUpdateServicesDto.prototype, "price", void 0);
class ServiceStatsDto {
    category;
    activeOnly;
}
exports.ServiceStatsDto = ServiceStatsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(service_category_enum_1.ServiceCategory, { message: 'La categoría debe ser válida' }),
    __metadata("design:type", String)
], ServiceStatsDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Incluir solo servicios activos' }),
    __metadata("design:type", Boolean)
], ServiceStatsDto.prototype, "activeOnly", void 0);
//# sourceMappingURL=service.dto.js.map