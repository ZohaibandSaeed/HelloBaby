import os
import httpx
from google import genai
from google.genai import types
from app.schemas.ocr import VerifyDoctorDocsRequest, VerifyDoctorDocsResponse


SYSTEM_PROMPT = """You are a strict medical credential verification OCR assistant for Hello Baby (a pregnancy guidance platform).

You will be given a doctor's declared profile full name and 3 to 5 uploaded documents (JPEG, PNG, WEBP, or PDF).
Each document is preceded by a label showing its declared docType:
- CNIC_FRONT (required): Front side of national identity card (e.g., Pakistani CNIC).
- MBBS_DEGREE (required): MBBS medical degree certificate.
- SPECIALIZATION_DEGREE (required): Specialization / postgraduate medical degree (e.g., FCPS, MD, MS, MRCOG, Diploma in Gynecology).
- CNIC_BACK (optional): Back side of national identity card.
- OTHER (optional): Additional supporting document (e.g., PMDC/PMC license, experience letter).

Carefully inspect EVERY document and perform these checks:
1. Readability: Is the text clear enough to verify the holder name and document purpose?
2. Document Type Validity: Does each image/PDF actually match its declared docType (e.g. don't accept a random photo, blank page, or unrelated document as an MBBS degree or CNIC)?
3. Identity / Name Matching: Extract the holder name from CNIC_FRONT, MBBS_DEGREE, and SPECIALIZATION_DEGREE, and compare them against the doctor's declared profile name. Ignore honorifics like "Dr.", "Mr.", "Ms.", "Mrs." and allow minor OCR/transliteration spacing differences. Ignore obvious father/husband name confusion only if the holder's own name clearly matches.
4. Authenticity Signals: Flag any obvious signs of editing, tampering, cut-and-paste text, or mismatched fonts/layouts.
5. Verdict Rule:
   - Return "ALLOW" ONLY when CNIC_FRONT, MBBS_DEGREE, and SPECIALIZATION_DEGREE are all valid, readable, show no obvious tampering, and belong to the same person matching the doctor's profile name.
   - Return "BLOCK" if ANY mandatory document is unreadable, wrong document type, mismatched name, or looks suspicious/tampered.
6. Summary: Write a concise, factual 2-3 sentence summary suitable for an Admin reviewer.
7. Flags: Include concise snake_case tags for any issues (e.g., blurry_image, name_mismatch, wrong_doc_type, suspected_tampering, missing_mandatory_info). Keep empty [] if no issues.
"""


def _get_gemini_config() -> tuple[str, str]:
    api_key = os.getenv("OCR_GEMINI_API_KEY", "").strip()
    model = os.getenv("OCR_GEMINI_MODEL", "gemini-3.8-flash").strip() or "gemini-3.8-flash"
    if not api_key:
        raise RuntimeError("OCR_GEMINI_API_KEY is not configured in ai_service environment")
    return api_key, model


async def _download_document(client: httpx.AsyncClient, url: str) -> bytes:
    response = await client.get(url)
    response.raise_for_status()
    return response.content


async def verify_doctor_documents(
    payload: VerifyDoctorDocsRequest,
) -> VerifyDoctorDocsResponse:
    api_key, model = _get_gemini_config()

    contents: list = [
        f"Doctor Profile Full Name: {payload.doctorFullName}",
        f"Total Documents Provided: {len(payload.documents)}",
    ]

    async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as http_client:
        for idx, doc in enumerate(payload.documents, start=1):
            file_bytes = await _download_document(http_client, doc.fileUrl)
            contents.append(
                f"Document {idx} — Declared docType: {doc.docType}, mimeType: {doc.mimeType}"
            )
            contents.append(
                types.Part.from_bytes(
                    data=file_bytes,
                    mime_type=doc.mimeType,
                )
            )

    genai_client = genai.Client(api_key=api_key)

    response = genai_client.models.generate_content(
        model=model,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            response_mime_type="application/json",
            response_schema=VerifyDoctorDocsResponse,
            temperature=0.1,
            thinking_config=types.ThinkingConfig(thinking_level="low"),
        ),
    )

    if response.parsed is not None and isinstance(response.parsed, VerifyDoctorDocsResponse):
        return response.parsed

    if not response.text:
        raise ValueError("Empty response received from Gemini OCR model")

    return VerifyDoctorDocsResponse.model_validate_json(response.text)
