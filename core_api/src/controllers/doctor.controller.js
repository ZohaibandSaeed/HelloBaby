const prisma = require('../config/db');
const { updateDoctorProfileSchema } = require('../validators/doctor.validator');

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
          hospitalName: true,
          hospitalAddress: true,
          hospitalPhone: true,
          city: true,
          consultationFee: true,
          availability: true,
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

async function getMyProfile(req, res, next) {
  try {
    const profile = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
      select: {
        id: true,
        userId: true,
        fullName: true,
        phone: true,
        specialization: true,
        experienceYears: true,
        bio: true,
        hospitalName: true,
        hospitalAddress: true,
        hospitalPhone: true,
        city: true,
        consultationFee: true,
        availability: true,
        isVerified: true,
        verificationStatus: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            email: true,
            authProvider: true,
            isActive: true,
          },
        },
      },
    });

    if (!profile) {
      return res.status(404).json({ error: 'Doctor profile not found' });
    }

    return res.json({ profile });
  } catch (err) {
    return next(err);
  }
}

async function updateMyProfile(req, res, next) {
  try {
    const data = updateDoctorProfileSchema.parse(req.body);

    const existing = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
      select: { id: true },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Doctor profile not found' });
    }

    const profile = await prisma.doctorProfile.update({
      where: { userId: req.user.id },
      data,
      select: {
        id: true,
        userId: true,
        fullName: true,
        phone: true,
        specialization: true,
        experienceYears: true,
        bio: true,
        hospitalName: true,
        hospitalAddress: true,
        hospitalPhone: true,
        city: true,
        consultationFee: true,
        availability: true,
        isVerified: true,
        verificationStatus: true,
        updatedAt: true,
        user: {
          select: {
            email: true,
            authProvider: true,
            isActive: true,
          },
        },
      },
    });

    return res.json({
      message: 'Doctor profile updated successfully',
      profile,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listDoctors, getMyProfile, updateMyProfile };
