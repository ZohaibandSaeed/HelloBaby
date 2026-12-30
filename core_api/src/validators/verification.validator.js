const { z } = require('zod');

const DOC_FIELD_TO_TYPE = {
  cnicFront: 'CNIC_FRONT',
  cnicBack: 'CNIC_BACK',
  mbbsDegree: 'MBBS_DEGREE',
  specializationDegree: 'SPECIALIZATION_DEGREE',
  otherDoc: 'OTHER',
};

const REQUIRED_DOC_FIELDS = [
  'cnicFront',
  'mbbsDegree',
  'specializationDegree',
];

const MIN_DOCS_COUNT = 3;
const MAX_DOCS_COUNT = 5;

function extractAndValidateDoctorDocs(filesObj) {
  if (!filesObj || typeof filesObj !== 'object') {
    return { error: 'Verification documents are required (3 to 5 files)' };
  }

  const missingFields = REQUIRED_DOC_FIELDS.filter(
    (field) => !Array.isArray(filesObj[field]) || filesObj[field].length === 0
  );

  if (missingFields.length > 0) {
    return {
      error: `Missing required document(s): ${missingFields.join(', ')}`,
    };
  }

  const documents = [];
  for (const [field, docType] of Object.entries(DOC_FIELD_TO_TYPE)) {
    const fileList = filesObj[field];
    if (!Array.isArray(fileList)) continue;

    for (const file of fileList) {
      documents.push({ field, docType, file });
    }
  }

  if (documents.length < MIN_DOCS_COUNT || documents.length > MAX_DOCS_COUNT) {
    return {
      error: `You must upload between ${MIN_DOCS_COUNT} and ${MAX_DOCS_COUNT} documents (received ${documents.length})`,
    };
  }

  return { documents };
}

const VERIFICATION_STATUSES = [
  'DOCUMENTS_REQUIRED',
  'PENDING_OCR',
  'AUTO_APPROVED',
  'AUTO_BLOCKED',
  'ADMIN_APPROVED',
  'ADMIN_REJECTED',
];

const adminDecisionSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT'], {
    error: 'decision must be APPROVE or REJECT',
  }),
  remarks: z.string().trim().max(1000).optional(),
});

const listVerificationsQuerySchema = z.object({
  status: z.enum(VERIFICATION_STATUSES).optional(),
});

module.exports = {
  DOC_FIELD_TO_TYPE,
  REQUIRED_DOC_FIELDS,
  MIN_DOCS_COUNT,
  MAX_DOCS_COUNT,
  VERIFICATION_STATUSES,
  extractAndValidateDoctorDocs,
  adminDecisionSchema,
  listVerificationsQuerySchema,
};
