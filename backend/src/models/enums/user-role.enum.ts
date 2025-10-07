/**
 * User Role Enumeration
 * Defines all possible user roles in the system
 */

export enum UserRole {
  CLIENT = 'client',
  BARBER = 'barber',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING = 'pending',
}