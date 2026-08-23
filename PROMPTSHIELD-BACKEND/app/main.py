from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.database import Base, engine
from app.database import models
from app.routes import detection
from app.routes.security_events import router as security_events_router
import socketio
from app.socket_server import sio

Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="PromptShield API",
    description="AI-Powered Enterprise Guardrail for Sensitive Data Leakage Prevention",
    version="1.0.0"
)


# Allow the React frontend to communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(security_events_router)
app.include_router(detection.router)


@app.get("/")
def root():
    return {
        "application": "PromptShield",
        "status": "active",
        "message": "PromptShield backend is running successfully"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "PromptShield Security Backend",
        "version": "1.0.0"
    }
socket_app = socketio.ASGIApp(
    sio,
    other_asgi_app=app
)