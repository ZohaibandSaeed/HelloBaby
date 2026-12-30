const express = require('express');
const quizController = require('../controllers/quiz.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Quizzes
 *   description: Doctor verification quizzes (MCQs & short-text questions) created and graded by Admin/Super Admin
 */

/**
 * @swagger
 * /api/v1/quizzes:
 *   post:
 *     summary: Create a doctor verification quiz (Admin & Super Admin)
 *     tags: [Quizzes]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - questions
 *             properties:
 *               title:
 *                 type: string
 *                 example: Prenatal Care Verification Quiz
 *               description:
 *                 type: string
 *               passingMarks:
 *                 type: integer
 *                 example: 5
 *               isActive:
 *                 type: boolean
 *                 example: true
 *               questions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - questionText
 *                     - type
 *                   properties:
 *                     questionText:
 *                       type: string
 *                       example: Which vitamin is essential in early pregnancy?
 *                     type:
 *                       type: string
 *                       enum: [MCQ, SHORT_TEXT]
 *                     options:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["Folic Acid", "Vitamin K", "Vitamin E"]
 *                     correctOption:
 *                       type: string
 *                       example: Folic Acid
 *                     marks:
 *                       type: integer
 *                       example: 2
 *     responses:
 *       201:
 *         description: Quiz created successfully
 */
router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  quizController.createQuiz
);

/**
 * @swagger
 * /api/v1/quizzes:
 *   get:
 *     summary: List all quizzes with questions and answers (Admin & Super Admin)
 *     tags: [Quizzes]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of quizzes
 */
router.get(
  '/',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  quizController.listQuizzes
);

/**
 * @swagger
 * /api/v1/quizzes/active:
 *   get:
 *     summary: Get active quizzes to attempt (Doctor only, correct answers hidden)
 *     tags: [Quizzes]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Active quizzes
 */
router.get(
  '/active',
  authenticate,
  authorize('DOCTOR'),
  quizController.getActiveQuizzesForDoctor
);

/**
 * @swagger
 * /api/v1/quizzes/{quizId}/submit:
 *   post:
 *     summary: Submit answers for a quiz (Doctor only)
 *     tags: [Quizzes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quizId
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
 *               - answers
 *             properties:
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - questionId
 *                   properties:
 *                     questionId:
 *                       type: string
 *                       format: uuid
 *                     selectedOption:
 *                       type: string
 *                     answerText:
 *                       type: string
 *     responses:
 *       201:
 *         description: Quiz submitted for admin review
 *       409:
 *         description: Already submitted
 */
router.post(
  '/:quizId/submit',
  authenticate,
  authorize('DOCTOR'),
  quizController.submitQuiz
);

/**
 * @swagger
 * /api/v1/quizzes/my-submissions:
 *   get:
 *     summary: View my quiz submissions and marks (Doctor only)
 *     tags: [Quizzes]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Doctor's quiz submissions
 */
router.get(
  '/my-submissions',
  authenticate,
  authorize('DOCTOR'),
  quizController.getMySubmissions
);

/**
 * @swagger
 * /api/v1/quizzes/submissions:
 *   get:
 *     summary: List all doctor quiz submissions (Admin & Super Admin)
 *     tags: [Quizzes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING_REVIEW, GRADED]
 *     responses:
 *       200:
 *         description: List of submissions
 */
router.get(
  '/submissions',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  quizController.listSubmissions
);

/**
 * @swagger
 * /api/v1/quizzes/submissions/{submissionId}/grade:
 *   patch:
 *     summary: Grade a doctor's quiz submission and optionally verify doctor (Admin & Super Admin)
 *     tags: [Quizzes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: submissionId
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
 *               - obtainedMarks
 *             properties:
 *               obtainedMarks:
 *                 type: number
 *                 example: 8
 *               passed:
 *                 type: boolean
 *               adminRemarks:
 *                 type: string
 *                 example: Strong prenatal knowledge
 *               verifyDoctor:
 *                 type: boolean
 *                 example: true
 *               answerMarks:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - answerId
 *                     - marksAwarded
 *                   properties:
 *                     answerId:
 *                       type: string
 *                       format: uuid
 *                     marksAwarded:
 *                       type: number
 *     responses:
 *       200:
 *         description: Submission graded
 */
router.patch(
  '/submissions/:submissionId/grade',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  quizController.gradeSubmission
);

module.exports = router;
