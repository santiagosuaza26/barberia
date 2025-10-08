/**
 * Settings Routes
 * Handles system configuration operations
 */

import { Router } from 'express';
import { SettingsController } from '@/controllers/settings.controller';

const router = Router();
const settingsController = new SettingsController();

/**
 * @swagger
 * /api/v1/settings:
 *   get:
 *     summary: Get system settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/', settingsController.getSettings);

/**
 * @swagger
 * /api/v1/settings:
 *   put:
 *     summary: Update system settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               businessName:
 *                 type: string
 *               address:
 *                 type: string
 *               phone:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               logoUrl:
 *                 type: string
 *               primaryColor:
 *                 type: string
 *               secondaryColor:
 *                 type: string
 *               workingHours:
 *                 type: object
 *                 properties:
 *                   monday:
 *                     type: object
 *                     properties:
 *                       start:
 *                         type: string
 *                       end:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 *                   tuesday:
 *                     type: object
 *                     properties:
 *                       start:
 *                         type: string
 *                       end:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 *                   wednesday:
 *                     type: object
 *                     properties:
 *                       start:
 *                         type: string
 *                       end:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 *                   thursday:
 *                     type: object
 *                     properties:
 *                       start:
 *                         type: string
 *                       end:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 *                   friday:
 *                     type: object
 *                     properties:
 *                       start:
 *                         type: string
 *                       end:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 *                   saturday:
 *                     type: object
 *                     properties:
 *                       start:
 *                         type: string
 *                       end:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 *                   sunday:
 *                     type: object
 *                     properties:
 *                       start:
 *                         type: string
 *                       end:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 *               emailSettings:
 *                 type: object
 *                 properties:
 *                   confirmationEmail:
 *                     type: boolean
 *                   reminderEmail:
 *                     type: boolean
 *                   welcomeEmail:
 *                     type: boolean
 *     responses:
 *       200:
 *         description: Settings updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.put('/', settingsController.updateAllSettings);

/**
 * @swagger
 * /api/v1/settings/business:
 *   get:
 *     summary: Get business settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Business settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/business', settingsController.getBusinessSettings);

/**
 * @swagger
 * /api/v1/settings/business:
 *   put:
 *     summary: Update business settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               businessName:
 *                 type: string
 *               address:
 *                 type: string
 *               phone:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               logoUrl:
 *                 type: string
 *               primaryColor:
 *                 type: string
 *               secondaryColor:
 *                 type: string
 *     responses:
 *       200:
 *         description: Business settings updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.put('/business', settingsController.updateBusinessSettings);

/**
 * @swagger
 * /api/v1/settings/emails:
 *   get:
 *     summary: Get email settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Email settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/emails', settingsController.getEmailSettings);

/**
 * @swagger
 * /api/v1/settings/emails:
 *   put:
 *     summary: Update email settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               confirmationEmail:
 *                 type: boolean
 *               reminderEmail:
 *                 type: boolean
 *               welcomeEmail:
 *                 type: boolean
 *               smtpHost:
 *                 type: string
 *               smtpPort:
 *                 type: integer
 *               smtpUser:
 *                 type: string
 *               smtpPass:
 *                 type: string
 *     responses:
 *       200:
 *         description: Email settings updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.put('/emails', settingsController.updateEmailSettings);

/**
 * @swagger
 * /api/v1/settings/backup:
 *   post:
 *     summary: Create system backup
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Backup created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.post('/backup', settingsController.createBackup);

export default router;