const express = require('express');
const { rateLimit } = require('express-rate-limit');
const adminController = require('../controllers/admin.controller');
const verificationController = require('../controllers/verification.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

const adminAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again later.' },
});

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Rigid Admin & Super Admin Portal APIs
 */

/**
 * @swagger
 * /api/v1/admin/auth/login:
 *   post:
 *     summary: Admin / Super Admin login (strictly rejects Patient & Doctor accounts)
 *     tags: [Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@hellobaby.com
 *               password:
 *                 type: string
 *                 example: admin123
 *     responses:
 *       200:
 *         description: Logged in successfully (returns user, accessToken, refreshToken)
 *       401:
 *         description: Invalid admin credentials
 *       403:
 *         description: Access denied (non-admin account)
 */
router.post('/auth/login', adminAuthLimiter, adminController.login);

/**
 * @swagger
 * /api/v1/admin/me:
 *   get:
 *     summary: Get logged-in Admin or Super Admin profile
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Current admin profile
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get(
  '/me',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  adminController.me
);

/**
 * @swagger
 * /api/v1/admin/admins:
 *   post:
 *     summary: Create a new simple Admin account (Super Admin only)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - fullName
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: Sara Ahmed
 *               email:
 *                 type: string
 *                 format: email
 *                 example: sara.admin@hellobaby.com
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: AdminPass123
 *     responses:
 *       201:
 *         description: Admin created successfully
 *       403:
 *         description: Super Admin only
 *       409:
 *         description: Email already registered
 */
router.post(
  '/admins',
  authenticate,
  authorize('SUPER_ADMIN'),
  adminController.createAdmin
);

/**
 * @swagger
 * /api/v1/admin/admins:
 *   get:
 *     summary: List all simple Admin accounts (Super Admin only)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of simple admins
 *       403:
 *         description: Super Admin only
 */
router.get(
  '/admins',
  authenticate,
  authorize('SUPER_ADMIN'),
  adminController.listAdmins
);

/**
 * @swagger
 * /api/v1/admin/admins/{id}:
 *   delete:
 *     summary: Delete a simple Admin account (Super Admin only, cannot delete Super Admin)
 *     tags: [Admin]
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
 *         description: Admin deleted successfully
 *       403:
 *         description: Super Admin cannot be deleted or insufficient permissions
 *       404:
 *         description: Admin not found
 */
router.delete(
  '/admins/:id',
  authenticate,
  authorize('SUPER_ADMIN'),
  adminController.deleteAdmin
);

/**
 * @swagger
 * /api/v1/admin/doctors:
 *   get:
 *     summary: List all doctors (Admin & Super Admin)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all doctors with profiles and active/blocked status
 *       403:
 *         description: Forbidden
 */
router.get(
  '/doctors',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  adminController.listDoctors
);

/**
 * @swagger
 * /api/v1/admin/patients:
 *   get:
 *     summary: List all patients (Admin & Super Admin)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all patients with profiles and active/blocked status
 *       403:
 *         description: Forbidden
 */
router.get(
  '/patients',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  adminController.listPatients
);

/**
 * @swagger
 * /api/v1/admin/users/{id}/status:
 *   patch:
 *     summary: Block or Activate a Doctor or Patient account (Admin & Super Admin)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID of the Doctor or Patient
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isActive
 *             properties:
 *               isActive:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: User status updated (blocked users have refresh token revoked)
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User not found
 */
router.patch(
  '/users/:id/status',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  adminController.updateUserStatus
);

/**
 * @swagger
 * /api/v1/admin/payments:
 *   get:
 *     summary: Trace all payments between Patients and Doctors with summary (Admin & Super Admin)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, PAID]
 *       - in: query
 *         name: doctorId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: patientId
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Payment summary and full list of payment episodes with patient & doctor details
 *       403:
 *         description: Forbidden
 */
router.get(
  '/payments',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  adminController.listPayments
);

/**
 * @swagger
 * /api/v1/admin/verifications:
 *   get:
 *     summary: List all doctor document verifications with status summary (Admin & Super Admin)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [DOCUMENTS_REQUIRED, PENDING_OCR, AUTO_APPROVED, AUTO_BLOCKED, ADMIN_APPROVED, ADMIN_REJECTED]
 *         description: Filter verifications by status
 *     responses:
 *       200:
 *         description: Summary counts and list of doctor verification submissions
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin & Super Admin only)
 */
router.get(
  '/verifications',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  verificationController.adminListVerifications
);

/**
 * @swagger
 * /api/v1/admin/verifications/{id}:
 *   get:
 *     summary: Get full doctor verification details, document URLs, and OCR summary (Admin & Super Admin)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Verification ID
 *     responses:
 *       200:
 *         description: Full verification record with documents and OCR breakdown
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Verification record not found
 */
router.get(
  '/verifications/:id',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  verificationController.adminGetVerificationById
);

/**
 * @swagger
 * /api/v1/admin/verifications/{id}/decision:
 *   patch:
 *     summary: Approve or Reject a doctor verification — overrides OCR auto-allow or auto-block (Admin & Super Admin)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Verification ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - decision
 *             properties:
 *               decision:
 *                 type: string
 *                 enum: [APPROVE, REJECT]
 *                 example: APPROVE
 *               remarks:
 *                 type: string
 *                 example: All documents manually verified and match PMDC records.
 *     responses:
 *       200:
 *         description: Verification decision applied and doctor status synced
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Verification record not found
 */
router.patch(
  '/verifications/:id/decision',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  verificationController.adminDecideVerification
);

module.exports = router;
