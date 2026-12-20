const express = require('express');
const reportController = require('../controllers/report.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Patient medical reports on ImageKit.io with Public/Private visibility
 */

/**
 * @swagger
 * /api/v1/reports:
 *   post:
 *     summary: Upload a medical report to ImageKit.io (Patient only)
 *     tags: [Reports]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - title
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               title:
 *                 type: string
 *                 example: CBC Blood Test
 *               reportType:
 *                 type: string
 *                 enum: [LAB_TEST, ULTRASOUND, PRESCRIPTION, OTHER]
 *               isPublic:
 *                 type: boolean
 *                 default: false
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Report uploaded successfully
 *       400:
 *         description: Validation error or missing file
 */
router.post(
  '/',
  authenticate,
  authorize('PATIENT'),
  upload.single('file'),
  reportController.uploadReport
);

/**
 * @swagger
 * /api/v1/reports:
 *   get:
 *     summary: Get all my uploaded reports (Public & Private) (Patient only)
 *     tags: [Reports]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of patient's reports
 */
router.get(
  '/',
  authenticate,
  authorize('PATIENT'),
  reportController.getMyReports
);

/**
 * @swagger
 * /api/v1/reports/patient/{patientId}:
 *   get:
 *     summary: Get a patient's Public reports only (Doctor only)
 *     tags: [Reports]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of public reports
 *       403:
 *         description: No active agreement with this patient
 */
router.get(
  '/patient/:patientId',
  authenticate,
  authorize('DOCTOR'),
  reportController.getPatientPublicReports
);

/**
 * @swagger
 * /api/v1/reports/{id}/visibility:
 *   patch:
 *     summary: Toggle report visibility between Public and Private (Patient only)
 *     tags: [Reports]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isPublic
 *             properties:
 *               isPublic:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Visibility updated
 */
router.patch(
  '/:id/visibility',
  authenticate,
  authorize('PATIENT'),
  reportController.toggleVisibility
);

/**
 * @swagger
 * /api/v1/reports/{id}:
 *   delete:
 *     summary: Delete a report from ImageKit.io and DB (Patient only)
 *     tags: [Reports]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Report deleted
 */
router.delete(
  '/:id',
  authenticate,
  authorize('PATIENT'),
  reportController.deleteReport
);

module.exports = router;
