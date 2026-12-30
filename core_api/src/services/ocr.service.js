const env = require('../config/env');

const OCR_TIMEOUT_MS = 45000;

async function runDoctorDocsOcr({ doctorFullName, documents }) {
  const endpoint = `${env.aiServiceUrl.replace(/\/$/, '')}/api/v1/ocr/verify-doctor-docs`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), OCR_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctorFullName,
        documents: documents.map((doc) => ({
          docType: doc.docType,
          fileUrl: doc.fileUrl,
          mimeType: doc.mimeType,
        })),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      return {
        ok: false,
        error: `AI service returned ${response.status}: ${errorBody || response.statusText}`,
      };
    }

    const data = await response.json();
    return { ok: true, data };
  } catch (err) {
    const message =
      err.name === 'AbortError'
        ? 'OCR verification request timed out'
        : err.message || 'Unable to reach AI OCR service';
    return { ok: false, error: message };
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = { runDoctorDocsOcr };
