from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from app.routes.ocr import router as ocr_router

app = FastAPI(
    title="Hello Baby AI Service",
    description="AI & ML service for pregnancy guidance",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ocr_router)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "ai_service"}
