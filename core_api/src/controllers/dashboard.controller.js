const prisma = require('../config/db');

async function getDashboard(req, res, next) {
  try {
    if (req.user.role === 'PATIENT') {
      const patient = await prisma.patientProfile.findUnique({
        where: { userId: req.user.id },
        include: {
          primaryDoctor: {
            select: {
              id: true,
              userId: true,
              fullName: true,
              specialization: true,
              experienceYears: true,
              bio: true,
              isVerified: true,
            },
          },
        },
      });

      if (!patient) {
        return res.status(404).json({ error: 'Patient profile not found' });
      }

      const [activeAgreement, pendingProposals] = await Promise.all([
        patient.primaryDoctorId
          ? prisma.agreement.findFirst({
              where: {
                patientId: patient.id,
                doctorId: patient.primaryDoctorId,
                status: 'ACCEPTED',
              },
              orderBy: { updatedAt: 'desc' },
              include: {
                paymentEpisodes: { orderBy: { episodeNumber: 'asc' } },
              },
            })
          : null,
        prisma.agreement.findMany({
          where: {
            patientId: patient.id,
            status: { in: ['PENDING', 'COUNTERED'] },
          },
          orderBy: { updatedAt: 'desc' },
          include: {
            doctor: {
              select: { id: true, fullName: true, specialization: true },
            },
          },
        }),
      ]);

      return res.json({
        role: 'PATIENT',
        profile: {
          id: patient.id,
          fullName: patient.fullName,
          pregnancyWeek: patient.pregnancyWeek,
          age: patient.age,
        },
        hasPrimaryDoctor: Boolean(patient.primaryDoctor),
        primaryDoctor: patient.primaryDoctor,
        activeAgreement,
        pendingProposals,
      });
    }

    // DOCTOR Dashboard
    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor profile not found' });
    }

    const [activeAgreements, pendingProposals, latestVerification] =
      await Promise.all([
        prisma.agreement.findMany({
          where: { doctorId: doctor.id, status: 'ACCEPTED' },
          orderBy: { updatedAt: 'desc' },
          include: {
            patient: {
              select: {
                id: true,
                userId: true,
                fullName: true,
                age: true,
                pregnancyWeek: true,
              },
            },
            paymentEpisodes: { orderBy: { episodeNumber: 'asc' } },
          },
        }),
        prisma.agreement.findMany({
          where: {
            doctorId: doctor.id,
            status: { in: ['PENDING', 'COUNTERED'] },
          },
          orderBy: { updatedAt: 'desc' },
          include: {
            patient: {
              select: {
                id: true,
                userId: true,
                fullName: true,
                age: true,
                pregnancyWeek: true,
              },
            },
          },
        }),
        prisma.doctorVerification.findFirst({
          where: { doctorId: doctor.id },
          orderBy: { createdAt: 'desc' },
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
        }),
      ]);

    return res.json({
      role: 'DOCTOR',
      profile: {
        id: doctor.id,
        fullName: doctor.fullName,
        specialization: doctor.specialization,
        experienceYears: doctor.experienceYears,
        isVerified: doctor.isVerified,
        verificationStatus: doctor.verificationStatus,
      },
      latestVerification,
      activePatientsCount: activeAgreements.length,
      activeAgreements,
      pendingProposals,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDashboard };
