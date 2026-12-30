import httpx
from fastapi import APIRouter, HTTPException
from app.schemas.ocr import VerifyDoctorDocsRequest, VerifyDoctorDocsResponse
from app.services.gemini_ocr import verify_doctor_documents

router = APIRouter(prefix="/api/v1/ocr", tags=["OCR Verification"])


@router.post(
    "/verify-doctor-docs",
    response_model=VerifyDoctorDocsResponse,
    summary="Verify doctor CNIC, MBBS, and Specialization documents using Gemini 3.8 Flash OCR",
)
async def verify_doctor_docs(payload: VerifyDoctorDocsRequest):
    try:
        return await verify_doctor_documents(payload)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to download document from storage: {exc}",
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"OCR verification failed: {exc}",
        ) from exc
