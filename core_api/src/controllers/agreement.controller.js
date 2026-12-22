const prisma = require('../config/db');
const {
  createProposalSchema,
  respondProposalSchema,
} = require('../validators/agreement.validator');

function resolveEpisodesCount(paymentPlanType, requestedCount) {
  if (paymentPlanType === 'ONE_TIME') return 1;
  if (paymentPlanType === 'TWO_INSTALLMENTS') return 2;
  return requestedCount || 3;
}

async function createProposal(req, res, next) {
  try {
    const data = createProposalSchema.parse(req.body);

    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    const doctor = await prisma.doctorProfile.findUnique({
      where: { id: data.doctorId },
    });
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    const existingPending = await prisma.agreement.findFirst({
      where: {
        patientId: patient.id,
        doctorId: doctor.id,
        status: 'PENDING',
      },
    });
    if (existingPending) {
      return res.status(409).json({
        error: 'You already have a pending proposal with this doctor',
      });
    }

    const episodesCount = resolveEpisodesCount(data.paymentPlanType, data.episodesCount);

    const proposal = await prisma.agreement.create({
      data: {
        patientId: patient.id,
        doctorId: doctor.id,
        totalAmount: data.totalAmount,
        paymentPlanType: data.paymentPlanType,
        episodesCount,
        conditions: data.conditions,
      },
      include: {
        doctor: {
          select: { id: true, fullName: true, specialization: true },
        },
      },
    });

    return res.status(201).json({ proposal });
  } catch (err) {
    return next(err);
  }
}

async function listAgreements(req, res, next) {
  try {
    if (req.user.role === 'PATIENT') {
      const patient = await prisma.patientProfile.findUnique({
        where: { userId: req.user.id },
      });
      if (!patient) return res.status(404).json({ error: 'Patient profile not found' });

      const agreements = await prisma.agreement.findMany({
        where: { patientId: patient.id },
        orderBy: { createdAt: 'desc' },
        include: {
          doctor: {
            select: { id: true, fullName: true, specialization: true, experienceYears: true },
          },
          paymentEpisodes: { orderBy: { episodeNumber: 'asc' } },
        },
      });
      return res.json({ agreements });
    }

    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!doctor) return res.status(404).json({ error: 'Doctor profile not found' });

    const agreements = await prisma.agreement.findMany({
      where: { doctorId: doctor.id },
      orderBy: { createdAt: 'desc' },
      include: {
        patient: {
          select: { id: true, fullName: true, age: true, pregnancyWeek: true },
        },
        paymentEpisodes: { orderBy: { episodeNumber: 'asc' } },
      },
    });
    return res.json({ agreements });
  } catch (err) {
    return next(err);
  }
}

async function respondToProposal(req, res, next) {
  try {
    const { id } = req.params;
    const data = respondProposalSchema.parse(req.body);

    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor profile not found' });
    }

    const agreement = await prisma.agreement.findUnique({
      where: { id },
    });
    if (!agreement || agreement.doctorId !== doctor.id) {
      return res.status(404).json({ error: 'Proposal not found' });
    }
    if (agreement.status !== 'PENDING') {
      return res.status(400).json({ error: `Proposal is already ${agreement.status}` });
    }

    if (data.action === 'REJECT') {
      const rejected = await prisma.agreement.update({
        where: { id },
        data: {
          status: 'REJECTED',
          rejectionReason: data.rejectionReason || null,
        },
      });
      return res.json({ agreement: rejected });
    }

    const totalCents = Math.round(agreement.totalAmount * 100);
    const baseCents = Math.floor(totalCents / agreement.episodesCount);
    const remainderCents = totalCents - baseCents * agreement.episodesCount;

    const accepted = await prisma.$transaction(async (tx) => {
      const updated = await tx.agreement.update({
        where: { id },
        data: { status: 'ACCEPTED' },
      });

      const episodesData = Array.from({ length: agreement.episodesCount }, (_, idx) => ({
        agreementId: agreement.id,
        episodeNumber: idx + 1,
        amount:
          idx === agreement.episodesCount - 1
            ? (baseCents + remainderCents) / 100
            : baseCents / 100,
      }));

      await tx.paymentEpisode.createMany({ data: episodesData });

      await tx.patientProfile.update({
        where: { id: agreement.patientId },
        data: { primaryDoctorId: doctor.id },
      });

      return tx.agreement.findUnique({
        where: { id: updated.id },
        include: {
          patient: {
            select: { id: true, fullName: true, age: true, pregnancyWeek: true },
          },
          paymentEpisodes: { orderBy: { episodeNumber: 'asc' } },
        },
      });
    });

    return res.json({ agreement: accepted });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createProposal, listAgreements, respondToProposal };
