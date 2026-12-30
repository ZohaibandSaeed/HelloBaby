const prisma = require('../config/db');
const imagekit = require('../config/imagekit');
const { runDoctorDocsOcr } = require('../services/ocr.service');
const {
  extractAndValidateDoctorDocs,
} = require('../validators/verification.validator');

const REUPLOADABLE_STATUSES = [
  'DOCUMENTS_REQUIRED',
  'AUTO_BLOCKED',
  'ADMIN_REJECTED',
];

async function uploadDoctorDocuments(req, res, next) {
  const uploadedFileIds = [];

  try {
    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
      select: { id: true, fullName: true, verificationStatus: true },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor profile not found' });
    }

    const { documents, error } = extractAndValidateDoctorDocs(req.files);
    if (error) {
      return res.status(400).json({ error });
    }

    const uploadedDocs = [];
    for (const { docType, file } of documents) {
      const safeName = (file.originalname || 'document').replace(/[^a-zA-Z0-9._-]/g, '_');
      const uploadResult = await imagekit.upload({
        file: file.buffer,
        fileName: `${Date.now()}_${docType}_${safeName}`,
        folder: `/hello_baby/verifications/${doctor.id}`,
      });

      uploadedFileIds.push(uploadResult.fileId);
      uploadedDocs.push({
        docType,
        fileUrl: uploadResult.url,
        fileId: uploadResult.fileId,
        mimeType: file.mimetype,
        originalName: file.originalname,
      });
    }

    const verification = await prisma.$transaction(async (tx) => {
      const created = await tx.doctorVerification.create({
        data: {
          doctorId: doctor.id,
          status: 'PENDING_OCR',
          documents: {
            create: uploadedDocs,
          },
        },
        include: {
          documents: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });

      await tx.doctorProfile.update({
        where: { id: doctor.id },
        data: { verificationStatus: 'PENDING_OCR' },
      });

      return created;
    });

    // Run automated Gemini 3.8 Flash OCR verification via ai_service
    const ocrResult = await runDoctorDocsOcr({
      doctorFullName: doctor.fullName,
      documents: verification.documents,
    });

    if (ocrResult.ok && ocrResult.data) {
      const {
        verdict,
        confidence,
        summary,
        nameMatch,
        extractedDocs,
        flags,
      } = ocrResult.data;

      const isAllowed = verdict === 'ALLOW';
      const nextStatus = isAllowed ? 'AUTO_APPROVED' : 'AUTO_BLOCKED';

      const updatedVerification = await prisma.$transaction(async (tx) => {
        const updated = await tx.doctorVerification.update({
          where: { id: verification.id },
          data: {
            status: nextStatus,
            ocrVerdict: verdict,
            ocrConfidence: typeof confidence === 'number' ? confidence : null,
            ocrSummary: summary || null,
            ocrDetails: {
              nameMatch: nameMatch || null,
              extractedDocs: extractedDocs || [],
              flags: Array.isArray(flags) ? flags : [],
            },
          },
          include: {
            documents: {
              orderBy: { createdAt: 'asc' },
            },
          },
        });

        await tx.doctorProfile.update({
          where: { id: doctor.id },
          data: {
            verificationStatus: nextStatus,
            isVerified: isAllowed,
          },
        });

        return updated;
      });

      return res.status(201).json({
        message: isAllowed
          ? 'Documents passed OCR check. Temporarily allowed pending final admin review.'
          : 'Documents flagged by OCR check. Temporarily blocked pending admin review or re-upload.',
        verification: updatedVerification,
      });
    }

    // Safe fallback if ai_service is unavailable or timed out
    const fallbackVerification = await prisma.$transaction(async (tx) => {
      const updated = await tx.doctorVerification.update({
        where: { id: verification.id },
        data: {
          status: 'PENDING_OCR',
          ocrVerdict: 'ERROR',
          ocrSummary: `OCR check could not complete: ${ocrResult.error}`,
        },
        include: {
          documents: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });

      await tx.doctorProfile.update({
        where: { id: doctor.id },
        data: {
          verificationStatus: 'PENDING_OCR',
          isVerified: false,
        },
      });

      return updated;
    });

    return res.status(201).json({
      message:
        'Documents uploaded, but automated OCR service is currently unavailable. Pending manual/retry review.',
      verification: fallbackVerification,
    });
  } catch (err) {
    // Cleanup orphaned ImageKit uploads if DB save failed
    if (uploadedFileIds.length > 0) {
      await Promise.all(
        uploadedFileIds.map((fileId) => imagekit.deleteFile(fileId).catch(() => {}))
      );
    }
    return next(err);
  }
}

async function getMyVerificationStatus(req, res, next) {
  try {
    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
      select: {
        id: true,
        fullName: true,
        isVerified: true,
        verificationStatus: true,
        verifications: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            documents: {
              orderBy: { createdAt: 'asc' },
              select: {
                id: true,
                docType: true,
                fileUrl: true,
                mimeType: true,
                originalName: true,
                createdAt: true,
              },
            },
          },
        },
      },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor profile not found' });
    }

    const latestVerification = doctor.verifications[0] || null;

    return res.json({
      verificationStatus: doctor.verificationStatus,
      isVerified: doctor.isVerified,
      canReupload: REUPLOADABLE_STATUSES.includes(doctor.verificationStatus),
      latestVerification,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  uploadDoctorDocuments,
  getMyVerificationStatus,
};
