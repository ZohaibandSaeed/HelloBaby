const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Role-based main dashboard
 */

/**
 * @swagger
 * /api/v1/dashboard:
 *   get:
 *     summary: Get role-based dashboard (Patient or Doctor)
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Returns Patient dashboard (hasPrimaryDoctor, primaryDoctor, activeAgreement, pendingProposals) or Doctor dashboard (activePatientsCount, activeAgreements, pendingProposals)
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticate, dashboardController.getDashboard);

module.exports = router;
