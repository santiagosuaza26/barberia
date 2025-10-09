/**
 * Appointment Status Enumeration
 * Defines all possible appointment statuses
 * Must match Prisma enum values exactly
 */

export enum AppointmentStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}