const prisma = require('../config/db');
const { createCheckInSchema } = require('../validators/checkin.validator');

async function createCheckIn(req, res, next) {
  try {
    const data = createCheckInSchema.parse(req.body);

    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    const lastCheckIn = await prisma.dailyCheckIn.findFirst({
      where: { patientId: patient.id },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });

    let daysSinceLastCheckIn = null;
    if (lastCheckIn) {
      const diffMs = Date.now() - lastCheckIn.createdAt.getTime();
      daysSinceLastCheckIn = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    }

    const checkIn = await prisma.dailyCheckIn.create({
      data: {
        patientId: patient.id,
        ...data,
        daysSinceLastCheckIn,
      },
    });

    return res.status(201).json({ checkIn });
  } catch (err) {
    return next(err);
  }
}

async function getMyCheckIns(req, res, next) {
  try {
    const { limit = 30 } = req.query;
    const take = Math.min(Number(limit) || 30, 100);

    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    const checkIns = await prisma.dailyCheckIn.findMany({
      where: { patientId: patient.id },
      orderBy: { createdAt: 'desc' },
      take,
    });

    return res.json({ checkIns });
  } catch (err) {
    return next(err);
  }
}

async function getPatientCheckIns(req, res, next) {
  try {
    const { patientId } = req.params;
    const { limit = 30 } = req.query;
    const take = Math.min(Number(limit) || 30, 100);

    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor profile not found' });
    }

    const activeAgreement = await prisma.agreement.findFirst({
      where: {
        doctorId: doctor.id,
        patientId,
        status: 'ACCEPTED',
      },
    });

    if (!activeAgreement) {
      return res.status(403).json({
        error: 'You do not have an active care agreement with this patient',
      });
    }

    const checkIns = await prisma.dailyCheckIn.findMany({
      where: { patientId },
      orderBy: { createdAt: 'desc' },
      take,
    });

    return res.json({ checkIns });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createCheckIn, getMyCheckIns, getPatientCheckIns };
