from typing import Literal, Optional
from pydantic import BaseModel, Field


DocType = Literal[
    "CNIC_FRONT",
    "CNIC_BACK",
    "MBBS_DEGREE",
    "SPECIALIZATION_DEGREE",
    "OTHER",
]


class DocumentInput(BaseModel):
    docType: DocType
    fileUrl: str = Field(..., min_length=1)
    mimeType: str = Field(..., min_length=1)


class VerifyDoctorDocsRequest(BaseModel):
    doctorFullName: str = Field(..., min_length=1)
    documents: list[DocumentInput] = Field(..., min_length=3, max_length=5)


class ExtractedDoc(BaseModel):
    docType: DocType
    isValidType: bool = Field(
        ...,
        description="Whether the document visually matches its declared docType.",
    )
    isReadable: bool = Field(
        ...,
        description="Whether text in the document is clear enough to verify.",
    )
    holderName: Optional[str] = Field(
        default=None,
        description="Full name of the person extracted from this document.",
    )
    identifier: Optional[str] = Field(
        default=None,
        description="CNIC number, registration number, or degree/roll number if visible.",
    )
    institution: Optional[str] = Field(
        default=None,
        description="University, board, hospital, or issuing authority if visible.",
    )
    issueYear: Optional[str] = Field(
        default=None,
        description="Year of issuance or graduation if visible.",
    )
    notes: str = Field(
        default="",
        description="Brief note on what was found or any issue with this document.",
    )


class NameMatchResult(BaseModel):
    allMatch: bool = Field(
        ...,
        description="True if CNIC, MBBS degree, Specialization degree, and profile name refer to the same person (allowing minor title/spelling differences like 'Dr.').",
    )
    profileName: str
    cnicName: Optional[str] = None
    mbbsName: Optional[str] = None
    specializationName: Optional[str] = None
    notes: str = ""


class VerifyDoctorDocsResponse(BaseModel):
    verdict: Literal["ALLOW", "BLOCK"] = Field(
        ...,
        description="ALLOW if all mandatory docs are valid, readable, and belong to the same doctor; otherwise BLOCK.",
    )
    confidence: float = Field(
        ...,
        ge=0,
        le=100,
        description="Confidence score from 0 to 100.",
    )
    summary: str = Field(
        ...,
        description="Short 2-3 sentence summary for the Admin reviewing this doctor.",
    )
    nameMatch: NameMatchResult
    extractedDocs: list[ExtractedDoc]
    flags: list[str] = Field(
        default_factory=list,
        description="List of issues/warnings such as blurry_image, name_mismatch, wrong_doc_type, suspected_tampering, missing_mandatory_info.",
    )
