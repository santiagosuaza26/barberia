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
exports.AppointmentAvailabilityDto = exports.BulkAppointmentActionDto = exports.AppointmentFiltersDto = exports.RescheduleAppointmentDto = exports.CancelAppointmentDto = exports.ConfirmAppointmentDto = exports.AppointmentQueryDto = exports.AppointmentParamsDto = exports.UpdateAppointmentDto = exports.CreateAppointmentDto = void 0;
const class_validator_1 = require("class-validator");
const appointment_status_enum_1 = require("@/models/enums/appointment-status.enum");
class CreateAppointmentDto {
    clientId;
    barberId;
    serviceId;
    dateTime;
    notes;
}
exports.CreateAppointmentDto = CreateAppointmentDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del cliente debe ser un UUID válido' }),
    __metadata("design:type", String)
], CreateAppointmentDto.prototype, "clientId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del barbero debe ser un UUID válido' }),
    __metadata("design:type", String)
], CreateAppointmentDto.prototype, "barberId", void 0);
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del servicio debe ser un UUID válido' }),
    __metadata("design:type", String)
], CreateAppointmentDto.prototype, "serviceId", void 0);
__decorate([
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha y hora de la cita debe ser válida' }),
    __metadata("design:type", String)
], CreateAppointmentDto.prototype, "dateTime", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las notas deben ser texto' }),
    __metadata("design:type", String)
], CreateAppointmentDto.prototype, "notes", void 0);
class UpdateAppointmentDto {
    barberId;
    serviceId;
    dateTime;
    status;
    notes;
    internalNotes;
    duration;
    price;
    completedAt;
}
exports.UpdateAppointmentDto = UpdateAppointmentDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del barbero debe ser un UUID válido' }),
    __metadata("design:type", String)
], UpdateAppointmentDto.prototype, "barberId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del servicio debe ser un UUID válido' }),
    __metadata("design:type", String)
], UpdateAppointmentDto.prototype, "serviceId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha y hora de la cita debe ser válida' }),
    __metadata("design:type", String)
], UpdateAppointmentDto.prototype, "dateTime", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(appointment_status_enum_1.AppointmentStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], UpdateAppointmentDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las notas deben ser texto' }),
    __metadata("design:type", String)
], UpdateAppointmentDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las notas internas deben ser texto' }),
    __metadata("design:type", String)
], UpdateAppointmentDto.prototype, "internalNotes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateAppointmentDto.prototype, "duration", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateAppointmentDto.prototype, "price", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateAppointmentDto.prototype, "completedAt", void 0);
class AppointmentParamsDto {
    id;
}
exports.AppointmentParamsDto = AppointmentParamsDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID de la cita debe ser un UUID válido' }),
    __metadata("design:type", String)
], AppointmentParamsDto.prototype, "id", void 0);
class AppointmentQueryDto {
    status;
    dateFrom;
    dateTo;
    barberId;
    clientId;
}
exports.AppointmentQueryDto = AppointmentQueryDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(appointment_status_enum_1.AppointmentStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], AppointmentQueryDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], AppointmentQueryDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], AppointmentQueryDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del barbero debe ser un UUID válido' }),
    __metadata("design:type", String)
], AppointmentQueryDto.prototype, "barberId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del cliente debe ser un UUID válido' }),
    __metadata("design:type", String)
], AppointmentQueryDto.prototype, "clientId", void 0);
class ConfirmAppointmentDto {
    notes;
}
exports.ConfirmAppointmentDto = ConfirmAppointmentDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las notas de confirmación deben ser texto' }),
    __metadata("design:type", String)
], ConfirmAppointmentDto.prototype, "notes", void 0);
class CancelAppointmentDto {
    reason;
    notes;
}
exports.CancelAppointmentDto = CancelAppointmentDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'La razón de cancelación es requerida' }),
    (0, class_validator_1.MinLength)(5, { message: 'La razón debe tener al menos 5 caracteres' }),
    __metadata("design:type", String)
], CancelAppointmentDto.prototype, "reason", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Las notas adicionales deben ser texto' }),
    __metadata("design:type", String)
], CancelAppointmentDto.prototype, "notes", void 0);
class RescheduleAppointmentDto {
    dateTime;
    barberId;
    reason;
}
exports.RescheduleAppointmentDto = RescheduleAppointmentDto;
__decorate([
    (0, class_validator_1.IsDateString)({}, { message: 'La nueva fecha y hora debe ser válida' }),
    __metadata("design:type", String)
], RescheduleAppointmentDto.prototype, "dateTime", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del nuevo barbero debe ser un UUID válido' }),
    __metadata("design:type", String)
], RescheduleAppointmentDto.prototype, "barberId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La razón del reagendamiento debe ser texto' }),
    __metadata("design:type", String)
], RescheduleAppointmentDto.prototype, "reason", void 0);
class AppointmentFiltersDto {
    status;
    dateFrom;
    dateTo;
    barberId;
    clientId;
    search;
}
exports.AppointmentFiltersDto = AppointmentFiltersDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(appointment_status_enum_1.AppointmentStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], AppointmentFiltersDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha desde debe ser válida' }),
    __metadata("design:type", String)
], AppointmentFiltersDto.prototype, "dateFrom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha hasta debe ser válida' }),
    __metadata("design:type", String)
], AppointmentFiltersDto.prototype, "dateTo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del barbero debe ser un UUID válido' }),
    __metadata("design:type", String)
], AppointmentFiltersDto.prototype, "barberId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del cliente debe ser un UUID válido' }),
    __metadata("design:type", String)
], AppointmentFiltersDto.prototype, "clientId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El término de búsqueda debe ser texto' }),
    __metadata("design:type", String)
], AppointmentFiltersDto.prototype, "search", void 0);
class BulkAppointmentActionDto {
    appointmentIds;
    status;
    reason;
}
exports.BulkAppointmentActionDto = BulkAppointmentActionDto;
__decorate([
    (0, class_validator_1.IsEnum)(appointment_status_enum_1.AppointmentStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], BulkAppointmentActionDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La razón del cambio debe ser texto' }),
    __metadata("design:type", String)
], BulkAppointmentActionDto.prototype, "reason", void 0);
class AppointmentAvailabilityDto {
    date;
    serviceId;
    barberId;
}
exports.AppointmentAvailabilityDto = AppointmentAvailabilityDto;
__decorate([
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha debe ser válida' }),
    __metadata("design:type", String)
], AppointmentAvailabilityDto.prototype, "date", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del servicio debe ser un UUID válido' }),
    __metadata("design:type", String)
], AppointmentAvailabilityDto.prototype, "serviceId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del barbero debe ser un UUID válido' }),
    __metadata("design:type", String)
], AppointmentAvailabilityDto.prototype, "barberId", void 0);
//# sourceMappingURL=appointment.dto.js.map