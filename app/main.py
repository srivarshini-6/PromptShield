import os
import sys

# Prepend promptshield-ocr path to sys.path
ocr_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "promptshield-ocr", "promptshield-ocr")
if ocr_path not in sys.path:
    sys.path.insert(0, ocr_path)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.database import Base, engine
from app.database import models
from app.routes import detection
from app.routes.security_events import router as security_events_router
import socketio
from app.socket_server import sio
from app.routes.extension_events import router as extension_events_router

# Create database tables
Base.metadata.create_all(bind=engine)


# Create FastAPI application
fastapi_app = FastAPI(
    title="PromptShield API",
    description="AI-Powered Enterprise Guardrail for Sensitive Data Leakage Prevention",
    version="1.0.0"
)


# Allow frontend applications to communicate with backend
fastapi_app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:4200",
    "http://127.0.0.1:4200",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",

    "https://chatgpt.com",
    "https://chat.openai.com",
    "https://gemini.google.com",
    "https://claude.ai",
    "https://copilot.microsoft.com"
],
    allow_origin_regex=r"chrome-extension://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include API routers
fastapi_app.include_router(security_events_router)
fastapi_app.include_router(detection.router)
fastapi_app.include_router(extension_events_router)

@fastapi_app.get("/")
def root():
    return {
        "application": "PromptShield",
        "status": "active",
        "message": "PromptShield backend is running successfully"
    }


@fastapi_app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "PromptShield Security Backend",
        "version": "1.0.0"
    }


# Combine Socket.IO and FastAPI into one ASGI application
app = socketio.ASGIApp(
    sio,
    other_asgi_app=fastapi_app
)