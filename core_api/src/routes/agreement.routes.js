const express = require('express');
const agreementController = require('../controllers/agreement.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Agreements
 *   description: Patient-Doctor proposals, agreements, and payment episodes
 */

/**
 * @swagger
 * /api/v1/agreements/proposal:
 *   post:
 *     summary: Send a care & payment proposal to a doctor (Patient only)
 *     tags: [Agreements]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - doctorId
 *               - totalAmount
 *               - paymentPlanType
 *             properties:
 *               doctorId:
 *                 type: string
 *                 format: uuid
 *               totalAmount:
 *                 type: number
 *                 example: 15000
 *               paymentPlanType:
 *                 type: string
 *                 enum: [ONE_TIME, TWO_INSTALLMENTS, MONTHLY]
 *                 example: TWO_INSTALLMENTS
 *               episodesCount:
 *                 type: integer
 *                 description: Required for MONTHLY (e.g., 3, 6). Auto-set for ONE_TIME (1) & TWO_INSTALLMENTS (2).
 *                 example: 2
 *               conditions:
 *                 type: string
 *                 example: Weekly video check-ins and custom diet plan
 *     responses:
 *       201:
 *         description: Proposal sent successfully
 *       403:
 *         description: Forbidden (Patients only)
 *       409:
 *         description: Pending proposal already exists for this doctor
 */
router.post(
  '/proposal',
  authenticate,
  authorize('PATIENT'),
  agreementController.createProposal
);

/**
 * @swagger
 * /api/v1/agreements:
 *   get:
 *     summary: List all proposals and agreements for current user
 *     tags: [Agreements]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of agreements with payment episodes
 */
router.get('/', authenticate, agreementController.listAgreements);

/**
 * @swagger
 * /api/v1/agreements/{id}/respond:
 *   patch:
 *     summary: Accept, Reject, or Counter a pending proposal (Doctor only)
 *     tags: [Agreements]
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
 *               - action
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [ACCEPT, REJECT, COUNTER]
 *               counterAmount:
 *                 type: number
 *                 description: Required when action is COUNTER. Doctor can ONLY change the total amount (paymentPlanType and episodesCount remain locked).
 *                 example: 18000
 *               doctorNotes:
 *                 type: string
 *                 description: Optional notes from doctor when sending a counter offer
 *               rejectionReason:
 *                 type: string
 *                 description: Optional reason when rejecting
 *     responses:
 *       200:
 *         description: Proposal accepted, rejected, or countered
 *       403:
 *         description: Forbidden (Doctors only)
 *       404:
 *         description: Proposal not found
 */
router.patch(
  '/:id/respond',
  authenticate,
  authorize('DOCTOR'),
  agreementController.respondToProposal
);

/**
 * @swagger
 * /api/v1/agreements/{id}/patient-respond:
 *   patch:
 *     summary: Accept or Reject a Doctor's counter offer (Patient only)
 *     tags: [Agreements]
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
 *               - action
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [ACCEPT, REJECT]
 *               rejectionReason:
 *                 type: string
 *                 description: Optional reason when rejecting
 *     responses:
 *       200:
 *         description: Counter offer accepted (payment episodes created & primaryDoctor set) or rejected
 *       400:
 *         description: Proposal is not in COUNTERED state
 *       403:
 *         description: Forbidden (Patients only)
 *       404:
 *         description: Proposal not found
 */
router.patch(
  '/:id/patient-respond',
  authenticate,
  authorize('PATIENT'),
  agreementController.patientRespondToProposal
);

module.exports = router;
