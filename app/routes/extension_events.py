from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Any

router = APIRouter(
    prefix="/api/extension",
    tags=["Browser Extension"]
)


class ExtensionEvent(BaseModel):
    destination: str
    risk: str
    action: str
    detections: list[dict[str, Any]] = Field(default_factory=list)


# Privacy-safe metadata only
extension_events: list[dict[str, Any]] = []


@router.post("/event")
def receive_extension_event(event: ExtensionEvent):
    safe_event = {
        "destination": event.destination,
        "risk": event.risk,
        "action": event.action,
        "detections": event.detections
    }

    extension_events.insert(0, safe_event)

    return {
        "status": "received",
        "event": safe_event
    }


@router.get("/events")
def get_extension_events():
    return {
        "status": "success",
        "events": extension_events
    }