const prisma = require('../config/db');

async function listDoctors(req, res, next) {
  try {
    const { search, specialization, page = 1, limit = 20 } = req.query;
    const take = Math.min(Number(limit) || 20, 50);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where = {
      user: { isActive: true },
      verificationStatus: { notIn: ['AUTO_BLOCKED', 'ADMIN_REJECTED'] },
    };
    if (specialization) {
      where.specialization = { contains: String(specialization), mode: 'insensitive' };
    }
    if (search) {
      where.OR = [
        { fullName: { contains: String(search), mode: 'insensitive' } },
        { specialization: { contains: String(search), mode: 'insensitive' } },
      ];
    }

    const [doctors, total] = await Promise.all([
      prisma.doctorProfile.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          specialization: true,
          experienceYears: true,
          bio: true,
          isVerified: true,
          verificationStatus: true,
        },
      }),
      prisma.doctorProfile.count({ where }),
    ]);

    return res.json({
      doctors,
      pagination: {
        total,
        page: Math.max(Number(page) || 1, 1),
        limit: take,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listDoctors };
