const express = require('express');
const doctorController = require('../controllers/doctor.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Doctors
 *   description: Browse & search doctors (onboarding and side menu)
 */

/**
 * @swagger
 * /api/v1/doctors:
 *   get:
 *     summary: List available doctors
 *     tags: [Doctors]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by doctor name or specialization
 *       - in: query
 *         name: specialization
 *         schema:
 *           type: string
 *         description: Filter by specialization
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Paginated list of doctors
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticate, doctorController.listDoctors);

/**
 * @swagger
 * /api/v1/doctors/profile:
 *   get:
 *     summary: Get logged-in Doctor's own profile (Doctor only)
 *     tags: [Doctors]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Doctor profile details
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Doctors only)
 *       404:
 *         description: Doctor profile not found
 */
router.get(
  '/profile',
  authenticate,
  authorize('DOCTOR'),
  doctorController.getMyProfile
);

/**
 * @swagger
 * /api/v1/doctors/profile:
 *   patch:
 *     summary: Update logged-in Doctor's own profile (Doctor only)
 *     tags: [Doctors]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: Dr. Ayesha Khan
 *               phone:
 *                 type: string
 *                 example: "+923001234567"
 *               specialization:
 *                 type: string
 *                 example: Gynecologist & Obstetrician
 *               experienceYears:
 *                 type: integer
 *                 example: 8
 *               bio:
 *                 type: string
 *                 example: Senior prenatal specialist with 8+ years of experience.
 *               hospitalName:
 *                 type: string
 *                 example: Shifa International Hospital
 *               hospitalAddress:
 *                 type: string
 *                 example: Sector H-8/4, Islamabad
 *               hospitalPhone:
 *                 type: string
 *                 example: "+92518464646"
 *               city:
 *                 type: string
 *                 example: Islamabad
 *               consultationFee:
 *                 type: number
 *                 example: 2500
 *               availability:
 *                 type: object
 *                 example:
 *                   monday: { isOpen: true, startTime: "09:00", endTime: "17:00" }
 *                   tuesday: { isOpen: true, startTime: "09:00", endTime: "17:00" }
 *                   wednesday: { isOpen: true, startTime: "09:00", endTime: "17:00" }
 *                   thursday: { isOpen: true, startTime: "09:00", endTime: "17:00" }
 *                   friday: { isOpen: true, startTime: "09:00", endTime: "14:00" }
 *                   saturday: { isOpen: false, startTime: null, endTime: null }
 *                   sunday: { isOpen: false, startTime: null, endTime: null }
 *     responses:
 *       200:
 *         description: Doctor profile updated successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Doctors only)
 *       404:
 *         description: Doctor profile not found
 */
router.patch(
  '/profile',
  authenticate,
  authorize('DOCTOR'),
  doctorController.updateMyProfile
);

module.exports = router;
