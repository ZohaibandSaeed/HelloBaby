const prisma = require('../config/db');
const {
  createQuizSchema,
  submitQuizSchema,
  gradeSubmissionSchema,
} = require('../validators/quiz.validator');

async function createQuiz(req, res, next) {
  try {
    const data = createQuizSchema.parse(req.body);

    const totalMarks = data.questions.reduce((sum, q) => sum + (q.marks || 1), 0);

    const quiz = await prisma.quiz.create({
      data: {
        title: data.title,
        description: data.description,
        isActive: data.isActive,
        totalMarks,
        passingMarks: data.passingMarks,
        createdById: req.user.id,
        questions: {
          create: data.questions.map((q, idx) => ({
            questionText: q.questionText,
            type: q.type,
            options: q.type === 'MCQ' ? q.options : null,
            correctOption: q.type === 'MCQ' ? q.correctOption : null,
            marks: q.marks || 1,
            order: idx + 1,
          })),
        },
      },
      include: {
        questions: { orderBy: { order: 'asc' } },
      },
    });

    return res.status(201).json({ quiz });
  } catch (err) {
    return next(err);
  }
}

async function listQuizzes(req, res, next) {
  try {
    const quizzes = await prisma.quiz.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        questions: { orderBy: { order: 'asc' } },
        _count: { select: { submissions: true } },
      },
    });
    return res.json({ quizzes });
  } catch (err) {
    return next(err);
  }
}

async function getActiveQuizzesForDoctor(req, res, next) {
  try {
    const quizzes = await prisma.quiz.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            questionText: true,
            type: true,
            options: true,
            marks: true,
            order: true,
            // correctOption intentionally hidden from doctors
          },
        },
      },
    });
    return res.json({ quizzes });
  } catch (err) {
    return next(err);
  }
}

async function submitQuiz(req, res, next) {
  try {
    const { quizId } = req.params;
    const data = submitQuizSchema.parse(req.body);

    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor profile not found' });
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true },
    });
    if (!quiz || !quiz.isActive) {
      return res.status(404).json({ error: 'Active quiz not found' });
    }

    const existing = await prisma.quizSubmission.findFirst({
      where: { quizId: quiz.id, doctorId: doctor.id },
    });
    if (existing) {
      return res.status(409).json({
        error: 'You have already submitted this quiz',
      });
    }

    const questionMap = new Map(quiz.questions.map((q) => [q.id, q]));

    const answersData = data.answers.map((a) => {
      const q = questionMap.get(a.questionId);
      let marksAwarded = null;
      if (q && q.type === 'MCQ' && a.selectedOption) {
        marksAwarded =
          a.selectedOption.trim() === (q.correctOption || '').trim()
            ? q.marks
            : 0;
      }
      return {
        questionId: a.questionId,
        selectedOption: a.selectedOption || null,
        answerText: a.answerText || null,
        marksAwarded,
      };
    });

    const submission = await prisma.quizSubmission.create({
      data: {
        quizId: quiz.id,
        doctorId: doctor.id,
        totalMarks: quiz.totalMarks,
        status: 'PENDING_REVIEW',
        answers: {
          create: answersData,
        },
      },
      include: {
        answers: {
          include: {
            question: {
              select: {
                id: true,
                questionText: true,
                type: true,
                marks: true,
              },
            },
          },
        },
      },
    });

    return res.status(201).json({ submission });
  } catch (err) {
    return next(err);
  }
}

async function getMySubmissions(req, res, next) {
  try {
    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor profile not found' });
    }

    const submissions = await prisma.quizSubmission.findMany({
      where: { doctorId: doctor.id },
      orderBy: { createdAt: 'desc' },
      include: {
        quiz: { select: { id: true, title: true, passingMarks: true } },
        answers: {
          include: {
            question: {
              select: { id: true, questionText: true, type: true, marks: true },
            },
          },
        },
      },
    });

    return res.json({ submissions });
  } catch (err) {
    return next(err);
  }
}

async function listSubmissions(req, res, next) {
  try {
    const { status } = req.query;
    const where = status ? { status: String(status) } : {};

    const submissions = await prisma.quizSubmission.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        quiz: {
          select: { id: true, title: true, totalMarks: true, passingMarks: true },
        },
        doctor: {
          select: {
            id: true,
            fullName: true,
            specialization: true,
            isVerified: true,
            user: { select: { email: true } },
          },
        },
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    return res.json({ submissions });
  } catch (err) {
    return next(err);
  }
}

async function gradeSubmission(req, res, next) {
  try {
    const { submissionId } = req.params;
    const data = gradeSubmissionSchema.parse(req.body);

    const existing = await prisma.quizSubmission.findUnique({
      where: { id: submissionId },
      include: { quiz: true },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    const passed =
      typeof data.passed === 'boolean'
        ? data.passed
        : data.obtainedMarks >= existing.quiz.passingMarks;

    const updated = await prisma.$transaction(async (tx) => {
      if (Array.isArray(data.answerMarks)) {
        for (const am of data.answerMarks) {
          await tx.quizAnswer.update({
            where: { id: am.answerId },
            data: { marksAwarded: am.marksAwarded },
          });
        }
      }

      if (data.verifyDoctor === true) {
        await tx.doctorProfile.update({
          where: { id: existing.doctorId },
          data: { isVerified: true },
        });
      }

      return tx.quizSubmission.update({
        where: { id: submissionId },
        data: {
          status: 'GRADED',
          obtainedMarks: data.obtainedMarks,
          passed,
          adminRemarks: data.adminRemarks || null,
          gradedById: req.user.id,
          gradedAt: new Date(),
        },
        include: {
          doctor: {
            select: { id: true, fullName: true, isVerified: true },
          },
          answers: true,
        },
      });
    });

    return res.json({ submission: updated });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createQuiz,
  listQuizzes,
  getActiveQuizzesForDoctor,
  submitQuiz,
  getMySubmissions,
  listSubmissions,
  gradeSubmission,
};
