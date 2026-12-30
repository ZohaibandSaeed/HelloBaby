const prisma = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/password');
const { signAccessToken, signRefreshToken } = require('../utils/jwt');
const {
  adminLoginSchema,
  createAdminSchema,
  updateUserStatusSchema,
} = require('../validators/admin.validator');

function sanitizeUser(user) {
  const { passwordHash: _p, refreshTokenHash: _r, ...safeUser } = user;
  return safeUser;
}

async function login(req, res, next) {
  try {
    const data = adminLoginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { adminProfile: true },
    });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
      return res.status(403).json({
        error: 'Access denied: admin account required',
      });
    }

    const isValid = await comparePassword(data.password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    const payload = { sub: user.id, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    const refreshTokenHash = await hashPassword(refreshToken);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash },
    });

    return res.json({
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { adminProfile: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
}

async function createAdmin(req, res, next) {
  try {
    const data = createAdminSchema.parse(req.body);

    const existing = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    });

    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await hashPassword(data.password);

    const admin = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        role: 'ADMIN',
        authProvider: 'LOCAL',
        adminProfile: {
          create: {
            fullName: data.fullName,
            createdById: req.user.id,
          },
        },
      },
      include: { adminProfile: true },
    });

    return res.status(201).json({ admin: sanitizeUser(admin) });
  } catch (err) {
    return next(err);
  }
}

async function listAdmins(req, res, next) {
  try {
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        adminProfile: {
          select: {
            id: true,
            fullName: true,
            createdById: true,
          },
        },
      },
    });

    return res.json({ admins });
  } catch (err) {
    return next(err);
  }
}

async function deleteAdmin(req, res, next) {
  try {
    const { id } = req.params;

    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });

    if (!target) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    if (target.role === 'SUPER_ADMIN') {
      return res.status(403).json({
        error: 'Super Admin account cannot be deleted',
      });
    }

    if (target.role !== 'ADMIN') {
      return res.status(400).json({
        error: 'Target user is not an Admin',
      });
    }

    await prisma.user.delete({ where: { id } });

    return res.json({ message: 'Admin deleted successfully' });
  } catch (err) {
    return next(err);
  }
}

async function listDoctors(req, res, next) {
  try {
    const doctors = await prisma.user.findMany({
      where: { role: 'DOCTOR' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        authProvider: true,
        createdAt: true,
        doctorProfile: {
          include: {
            verifications: {
              orderBy: { createdAt: 'desc' },
              take: 1,
              select: {
                id: true,
                status: true,
                ocrVerdict: true,
                ocrConfidence: true,
                ocrSummary: true,
                adminRemarks: true,
                reviewedAt: true,
                createdAt: true,
              },
            },
          },
        },
      },
    });

    return res.json({ doctors });
  } catch (err) {
    return next(err);
  }
}

async function listPatients(req, res, next) {
  try {
    const patients = await prisma.user.findMany({
      where: { role: 'PATIENT' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        authProvider: true,
        createdAt: true,
        patientProfile: true,
      },
    });

    return res.json({ patients });
  } catch (err) {
    return next(err);
  }
}

async function updateUserStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive } = updateUserStatusSchema.parse(req.body);

    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });

    if (!target) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (target.role !== 'DOCTOR' && target.role !== 'PATIENT') {
      return res.status(403).json({
        error: 'You can only block or activate Doctor and Patient accounts',
      });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        isActive,
        ...(isActive ? {} : { refreshTokenHash: null }),
      },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return res.json({
      message: isActive
        ? `${target.role} account activated`
        : `${target.role} account blocked`,
      user: updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function listPayments(req, res, next) {
  try {
    const { status, doctorId, patientId } = req.query;

    const where = {};
    if (status === 'PENDING' || status === 'PAID') {
      where.status = status;
    }
    if (doctorId || patientId) {
      where.agreement = {
        ...(doctorId ? { doctorId: String(doctorId) } : {}),
        ...(patientId ? { patientId: String(patientId) } : {}),
      };
    }

    const payments = await prisma.paymentEpisode.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        agreement: {
          select: {
            id: true,
            totalAmount: true,
            paymentPlanType: true,
            episodesCount: true,
            status: true,
            patient: {
              select: {
                id: true,
                fullName: true,
                user: { select: { id: true, email: true } },
              },
            },
            doctor: {
              select: {
                id: true,
                fullName: true,
                specialization: true,
                user: { select: { id: true, email: true } },
              },
            },
          },
        },
      },
    });

    const summary = payments.reduce(
      (acc, p) => {
        acc.totalEpisodes += 1;
        acc.totalAmount += p.amount;
        if (p.status === 'PAID') {
          acc.paidCount += 1;
          acc.paidAmount += p.amount;
        } else {
          acc.pendingCount += 1;
          acc.pendingAmount += p.amount;
        }
        return acc;
      },
      {
        totalEpisodes: 0,
        totalAmount: 0,
        paidCount: 0,
        paidAmount: 0,
        pendingCount: 0,
        pendingAmount: 0,
      }
    );

    return res.json({ summary, payments });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  login,
  me,
  createAdmin,
  listAdmins,
  deleteAdmin,
  listDoctors,
  listPatients,
  updateUserStatus,
  listPayments,
};
