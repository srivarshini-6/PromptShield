from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.database.database import get_db
from app.database.models import SecurityEvent
from app.schemas.security_event import (
    SecurityEventCreate,
    SecurityEventResponse
)


router = APIRouter(
    prefix="/api/events",
    tags=["Security Events"]
)


# Create a security event
@router.post("/", response_model=SecurityEventResponse)
def create_security_event(
    event: SecurityEventCreate,
    db: Session = Depends(get_db)
):
    new_event = SecurityEvent(
        data_type=event.data_type,
        action=event.action,
        risk_level=event.risk_level,
        destination_domain=event.destination_domain,
        destination_type=event.destination_type,
        detection_count=event.detection_count,
        safe_summary=event.safe_summary,
        event_metadata=event.event_metadata
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


# Get all security events
@router.get("/", response_model=List[SecurityEventResponse])
def get_security_events(
    db: Session = Depends(get_db)
):
    events = (
        db.query(SecurityEvent)
        .order_by(SecurityEvent.created_at.desc())
        .all()
    )

    return events