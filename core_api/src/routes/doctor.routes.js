const express = require('express');
const doctorController = require('../controllers/doctor.controller');
const { authenticate } = require('../middleware/auth.middleware');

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

module.exports = router;
