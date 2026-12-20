const express = require('express');
const checkinController = require('../controllers/checkin.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: CheckIns
 *   description: Patient daily/periodic health check-ins
 */

/**
 * @swagger
 * /api/v1/checkins:
 *   post:
 *     summary: Submit a daily/periodic health check-in (Patient only)
 *     tags: [CheckIns]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               bpSystolic:
 *                 type: integer
 *                 example: 120
 *               bpDiastolic:
 *                 type: integer
 *                 example: 80
 *               hasFever:
 *                 type: boolean
 *                 example: false
 *               temperature:
 *                 type: number
 *                 example: 98.6
 *               weightKg:
 *                 type: number
 *                 example: 65.5
 *               painLevel:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 2
 *               painLocation:
 *                 type: string
 *                 example: Lower back
 *               fatigueLevel:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 3
 *               nauseaLevel:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 1
 *               hasSwelling:
 *                 type: boolean
 *                 example: false
 *               sleepHours:
 *                 type: number
 *                 example: 7.5
 *               waterGlasses:
 *                 type: integer
 *                 example: 8
 *               planAdherence:
 *                 type: string
 *                 enum: [YES, PARTIALLY, NO]
 *                 example: YES
 *               notes:
 *                 type: string
 *                 example: Feeling a bit tired in the evening
 *     responses:
 *       201:
 *         description: Check-in saved with daysSinceLastCheckIn calculated
 */
router.post(
  '/',
  authenticate,
  authorize('PATIENT'),
  checkinController.createCheckIn
);

/**
 * @swagger
 * /api/v1/checkins:
 *   get:
 *     summary: Get my check-in history (Patient only)
 *     tags: [CheckIns]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 30
 *     responses:
 *       200:
 *         description: List of check-ins
 */
router.get(
  '/',
  authenticate,
  authorize('PATIENT'),
  checkinController.getMyCheckIns
);

/**
 * @swagger
 * /api/v1/checkins/patient/{patientId}:
 *   get:
 *     summary: Get check-in history for an active patient (Doctor only)
 *     tags: [CheckIns]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 30
 *     responses:
 *       200:
 *         description: List of patient check-ins
 *       403:
 *         description: No active agreement with this patient
 */
router.get(
  '/patient/:patientId',
  authenticate,
  authorize('DOCTOR'),
  checkinController.getPatientCheckIns
);

module.exports = router;
