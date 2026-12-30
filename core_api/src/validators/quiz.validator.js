const { z } = require('zod');

const questionSchema = z
  .object({
    questionText: z.string().trim().min(3, 'Question text is required'),
    type: z.enum(['MCQ', 'SHORT_TEXT']),
    options: z.array(z.string().trim().min(1)).min(2).optional(),
    correctOption: z.string().trim().min(1).optional(),
    marks: z.number().int().min(1).default(1),
  })
  .refine(
    (q) => {
      if (q.type === 'MCQ') {
        return Array.isArray(q.options) && q.options.length >= 2 && Boolean(q.correctOption);
      }
      return true;
    },
    { message: 'MCQ questions require options (min 2) and correctOption' }
  );

const createQuizSchema = z.object({
  title: z.string().trim().min(3, 'Title is required').max(150),
  description: z.string().max(1000).optional(),
  passingMarks: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  questions: z.array(questionSchema).min(1, 'At least one question is required'),
});

const submitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid('Invalid questionId'),
        selectedOption: z.string().optional(),
        answerText: z.string().max(2000).optional(),
      })
    )
    .min(1, 'At least one answer is required'),
});

const gradeSubmissionSchema = z.object({
  obtainedMarks: z.number().min(0),
  passed: z.boolean().optional(),
  adminRemarks: z.string().max(1000).optional(),
  verifyDoctor: z.boolean().optional(),
  answerMarks: z
    .array(
      z.object({
        answerId: z.string().uuid(),
        marksAwarded: z.number().min(0),
      })
    )
    .optional(),
});

module.exports = {
  createQuizSchema,
  submitQuizSchema,
  gradeSubmissionSchema,
};
