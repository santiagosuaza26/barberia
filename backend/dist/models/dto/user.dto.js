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
exports.ChangeUserStatusDto = exports.ChangeUserRoleDto = exports.UserAppointmentsDto = exports.UserParamsDto = exports.UserQueryDto = exports.UpdateProfileDto = exports.UpdateUserDto = exports.CreateUserDto = void 0;
const class_validator_1 = require("class-validator");
const user_role_enum_1 = require("@/models/enums/user-role.enum");
class CreateUserDto {
    firstName;
    lastName;
    email;
    phone;
    document;
    role;
    avatarUrl;
}
exports.CreateUserDto = CreateUserDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'El nombre es requerido' }),
    (0, class_validator_1.MinLength)(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "firstName", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'Los apellidos son requeridos' }),
    (0, class_validator_1.MinLength)(2, { message: 'Los apellidos deben tener al menos 2 caracteres' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "lastName", void 0);
__decorate([
    (0, class_validator_1.IsEmail)({}, { message: 'Por favor, ingresa un correo electrónico válido' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El teléfono debe ser texto' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El documento debe ser texto' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "document", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(user_role_enum_1.UserRole, { message: 'El rol debe ser válido' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "role", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La URL del avatar debe ser texto' }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "avatarUrl", void 0);
class UpdateUserDto {
    firstName;
    lastName;
    email;
    phone;
    document;
    status;
    avatarUrl;
}
exports.UpdateUserDto = UpdateUserDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El nombre debe ser texto' }),
    (0, class_validator_1.MinLength)(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "firstName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Los apellidos deben ser texto' }),
    (0, class_validator_1.MinLength)(2, { message: 'Los apellidos deben tener al menos 2 caracteres' }),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "lastName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)({}, { message: 'Por favor, ingresa un correo electrónico válido' }),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El teléfono debe ser texto' }),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El documento debe ser texto' }),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "document", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(user_role_enum_1.UserStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La URL del avatar debe ser texto' }),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "avatarUrl", void 0);
class UpdateProfileDto {
    firstName;
    lastName;
    phone;
    document;
    avatarUrl;
}
exports.UpdateProfileDto = UpdateProfileDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El nombre debe ser texto' }),
    (0, class_validator_1.MinLength)(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "firstName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Los apellidos deben ser texto' }),
    (0, class_validator_1.MinLength)(2, { message: 'Los apellidos deben tener al menos 2 caracteres' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "lastName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El teléfono debe ser texto' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El documento debe ser texto' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "document", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'La URL del avatar debe ser texto' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "avatarUrl", void 0);
class UserQueryDto {
    role;
    status;
    search;
    includeInactive;
}
exports.UserQueryDto = UserQueryDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(user_role_enum_1.UserRole, { message: 'El rol debe ser válido' }),
    __metadata("design:type", String)
], UserQueryDto.prototype, "role", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(user_role_enum_1.UserStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], UserQueryDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'El término de búsqueda debe ser texto' }),
    __metadata("design:type", String)
], UserQueryDto.prototype, "search", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'El campo debe ser verdadero o falso' }),
    __metadata("design:type", Boolean)
], UserQueryDto.prototype, "includeInactive", void 0);
class UserParamsDto {
    id;
}
exports.UserParamsDto = UserParamsDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del usuario debe ser un UUID válido' }),
    __metadata("design:type", String)
], UserParamsDto.prototype, "id", void 0);
class UserAppointmentsDto {
    id;
    status;
}
exports.UserAppointmentsDto = UserAppointmentsDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID del usuario debe ser un UUID válido' }),
    __metadata("design:type", String)
], UserAppointmentsDto.prototype, "id", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'], {
        message: 'El estado debe ser válido'
    }),
    __metadata("design:type", String)
], UserAppointmentsDto.prototype, "status", void 0);
class ChangeUserRoleDto {
    role;
}
exports.ChangeUserRoleDto = ChangeUserRoleDto;
__decorate([
    (0, class_validator_1.IsEnum)(user_role_enum_1.UserRole, { message: 'El rol debe ser válido' }),
    __metadata("design:type", String)
], ChangeUserRoleDto.prototype, "role", void 0);
class ChangeUserStatusDto {
    status;
}
exports.ChangeUserStatusDto = ChangeUserStatusDto;
__decorate([
    (0, class_validator_1.IsEnum)(user_role_enum_1.UserStatus, { message: 'El estado debe ser válido' }),
    __metadata("design:type", String)
], ChangeUserStatusDto.prototype, "status", void 0);
//# sourceMappingURL=user.dto.js.map