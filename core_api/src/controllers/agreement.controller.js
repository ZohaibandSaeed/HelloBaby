const prisma = require('../config/db');
const {
  createProposalSchema,
  respondProposalSchema,
  patientRespondSchema,
} = require('../validators/agreement.validator');

function resolveEpisodesCount(paymentPlanType, requestedCount) {
  if (paymentPlanType === 'ONE_TIME') return 1;
  if (paymentPlanType === 'TWO_INSTALLMENTS') return 2;
  return requestedCount || 3;
}

async function acceptAgreementTx(agreement, lastActionBy) {
  const totalCents = Math.round(agreement.totalAmount * 100);
  const baseCents = Math.floor(totalCents / agreement.episodesCount);
  const remainderCents = totalCents - baseCents * agreement.episodesCount;

  return prisma.$transaction(async (tx) => {
    const updated = await tx.agreement.update({
      where: { id: agreement.id },
      data: { status: 'ACCEPTED', lastActionBy },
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
      data: { primaryDoctorId: agreement.doctorId },
    });

    return tx.agreement.findUnique({
      where: { id: updated.id },
      include: {
        patient: {
          select: { id: true, fullName: true, age: true, pregnancyWeek: true },
        },
        doctor: {
          select: { id: true, fullName: true, specialization: true },
        },
        paymentEpisodes: { orderBy: { episodeNumber: 'asc' } },
      },
    });
  });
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
    if (
      doctor.verificationStatus === 'AUTO_BLOCKED' ||
      doctor.verificationStatus === 'ADMIN_REJECTED'
    ) {
      return res.status(403).json({
        error: 'This doctor is currently blocked and cannot accept proposals',
      });
    }

    const existingOpen = await prisma.agreement.findFirst({
      where: {
        patientId: patient.id,
        doctorId: doctor.id,
        status: { in: ['PENDING', 'COUNTERED'] },
      },
    });
    if (existingOpen) {
      return res.status(409).json({
        error: 'You already have an active proposal negotiation with this doctor',
      });
    }

    const episodesCount = resolveEpisodesCount(data.paymentPlanType, data.episodesCount);

    const proposal = await prisma.agreement.create({
      data: {
        patientId: patient.id,
        doctorId: doctor.id,
        totalAmount: data.totalAmount,
        proposedAmount: data.totalAmount,
        paymentPlanType: data.paymentPlanType,
        episodesCount,
        conditions: data.conditions,
        lastActionBy: 'PATIENT',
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
        orderBy: { updatedAt: 'desc' },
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
      orderBy: { updatedAt: 'desc' },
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

    const agreement = await prisma.agreement.findUnique({ where: { id } });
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
          lastActionBy: 'DOCTOR',
        },
      });
      return res.json({ agreement: rejected });
    }

    if (
      doctor.verificationStatus === 'AUTO_BLOCKED' ||
      doctor.verificationStatus === 'ADMIN_REJECTED'
    ) {
      return res.status(403).json({
        error:
          'Your verification is currently blocked/rejected. Please re-upload your documents or wait for admin review.',
      });
    }

    if (data.action === 'COUNTER') {
      // Doctor can ONLY change totalAmount (and add optional doctorNotes).
      // paymentPlanType and episodesCount remain strictly locked as requested by the patient.
      const countered = await prisma.agreement.update({
        where: { id },
        data: {
          proposedAmount: agreement.proposedAmount ?? agreement.totalAmount,
          totalAmount: data.counterAmount,
          doctorNotes: data.doctorNotes || null,
          status: 'COUNTERED',
          lastActionBy: 'DOCTOR',
        },
        include: {
          patient: {
            select: { id: true, fullName: true, age: true, pregnancyWeek: true },
          },
        },
      });
      return res.json({ agreement: countered });
    }

    const accepted = await acceptAgreementTx(agreement, 'DOCTOR');
    return res.json({ agreement: accepted });
  } catch (err) {
    return next(err);
  }
}

async function patientRespondToProposal(req, res, next) {
  try {
    const { id } = req.params;
    const data = patientRespondSchema.parse(req.body);

    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    const agreement = await prisma.agreement.findUnique({ where: { id } });
    if (!agreement || agreement.patientId !== patient.id) {
      return res.status(404).json({ error: 'Proposal not found' });
    }
    if (agreement.status !== 'COUNTERED') {
      return res.status(400).json({
        error: `You can only respond to COUNTERED proposals (current: ${agreement.status})`,
      });
    }

    if (data.action === 'REJECT') {
      const rejected = await prisma.agreement.update({
        where: { id },
        data: {
          status: 'REJECTED',
          rejectionReason: data.rejectionReason || null,
          lastActionBy: 'PATIENT',
        },
      });
      return res.json({ agreement: rejected });
    }

    const accepted = await acceptAgreementTx(agreement, 'PATIENT');
    return res.json({ agreement: accepted });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createProposal,
  listAgreements,
  respondToProposal,
  patientRespondToProposal,
};
