const prisma = require('../config/db');
const imagekit = require('../config/imagekit');
const {
  createReportSchema,
  toggleVisibilitySchema,
} = require('../validators/report.validator');

async function uploadReport(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Report file is required' });
    }

    const data = createReportSchema.parse(req.body);

    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    const uploadResult = await imagekit.upload({
      file: req.file.buffer,
      fileName: `${Date.now()}_${req.file.originalname}`,
      folder: `/hello_baby/reports/${patient.id}`,
    });

    const report = await prisma.medicalReport.create({
      data: {
        patientId: patient.id,
        title: data.title,
        reportType: data.reportType || 'OTHER',
        fileUrl: uploadResult.url,
        fileId: uploadResult.fileId,
        isPublic: data.isPublic ?? false,
        notes: data.notes,
      },
    });

    return res.status(201).json({ report });
  } catch (err) {
    return next(err);
  }
}

async function getMyReports(req, res, next) {
  try {
    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    const reports = await prisma.medicalReport.findMany({
      where: { patientId: patient.id },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ reports });
  } catch (err) {
    return next(err);
  }
}

async function getPatientPublicReports(req, res, next) {
  try {
    const { patientId } = req.params;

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

    const reports = await prisma.medicalReport.findMany({
      where: {
        patientId,
        isPublic: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ reports });
  } catch (err) {
    return next(err);
  }
}

async function toggleVisibility(req, res, next) {
  try {
    const { id } = req.params;
    const { isPublic } = toggleVisibilitySchema.parse(req.body);

    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    const existing = await prisma.medicalReport.findUnique({ where: { id } });
    if (!existing || existing.patientId !== patient.id) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const report = await prisma.medicalReport.update({
      where: { id },
      data: { isPublic },
    });

    return res.json({ report });
  } catch (err) {
    return next(err);
  }
}

async function deleteReport(req, res, next) {
  try {
    const { id } = req.params;

    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    const existing = await prisma.medicalReport.findUnique({ where: { id } });
    if (!existing || existing.patientId !== patient.id) {
      return res.status(404).json({ error: 'Report not found' });
    }

    await imagekit.deleteFile(existing.fileId).catch(() => {});
    await prisma.medicalReport.delete({ where: { id } });

    return res.json({ message: 'Report deleted successfully' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  uploadReport,
  getMyReports,
  getPatientPublicReports,
  toggleVisibility,
  deleteReport,
};
