const express = require('express');
const verificationController = require('../controllers/verification.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

const uploadDoctorDocs = upload.fields([
  { name: 'cnicFront', maxCount: 1 },
  { name: 'mbbsDegree', maxCount: 1 },
  { name: 'specializationDegree', maxCount: 1 },
  { name: 'cnicBack', maxCount: 1 },
  { name: 'otherDoc', maxCount: 1 },
]);

/**
 * @swagger
 * tags:
 *   name: Verification
 *   description: Doctor document verification (CNIC, MBBS, Specialization + optional supporting docs)
 */

/**
 * @swagger
 * /api/v1/verification/doctor/documents:
 *   post:
 *     summary: Upload 3 to 5 verification documents (Doctor only)
 *     description: Mandatory files are cnicFront, mbbsDegree, and specializationDegree. Optional files are cnicBack and otherDoc. Allowed formats are JPEG, PNG, WEBP, and PDF (max 10MB each).
 *     tags: [Verification]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - cnicFront
 *               - mbbsDegree
 *               - specializationDegree
 *             properties:
 *               cnicFront:
 *                 type: string
 *                 format: binary
 *                 description: Front side of CNIC (required)
 *               mbbsDegree:
 *                 type: string
 *                 format: binary
 *                 description: MBBS degree certificate (required)
 *               specializationDegree:
 *                 type: string
 *                 format: binary
 *                 description: Specialization degree certificate (required)
 *               cnicBack:
 *                 type: string
 *                 format: binary
 *                 description: Back side of CNIC (optional)
 *               otherDoc:
 *                 type: string
 *                 format: binary
 *                 description: Additional supporting document such as PMDC license (optional)
 *     responses:
 *       201:
 *         description: Documents uploaded and queued for OCR verification
 *       400:
 *         description: Missing required documents, invalid file count, or unsupported file type
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Doctors only)
 *       413:
 *         description: File size exceeds 10MB limit
 */
router.post(
  '/doctor/documents',
  authenticate,
  authorize('DOCTOR'),
  uploadDoctorDocs,
  verificationController.uploadDoctorDocuments
);

/**
 * @swagger
 * /api/v1/verification/doctor/status:
 *   get:
 *     summary: Get current doctor verification status and latest submission (Doctor only)
 *     tags: [Verification]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Verification status, uploaded documents, OCR summary, and admin remarks
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Doctors only)
 *       404:
 *         description: Doctor profile not found
 */
router.get(
  '/doctor/status',
  authenticate,
  authorize('DOCTOR'),
  verificationController.getMyVerificationStatus
);

module.exports = router;
