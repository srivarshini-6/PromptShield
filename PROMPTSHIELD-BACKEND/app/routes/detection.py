from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.services.detection_service import analyze_text
from app.database.database import get_db
from app.database.models import SecurityEvent


router = APIRouter(
    prefix="/api/detect",
    tags=["Sensitive Data Detection"]
)


class DetectionRequest(BaseModel):
    text: str
    destination_domain: str = "unknown"
    destination_type: str = "unknown"


@router.post("/")
def detect_sensitive_data(
    request: DetectionRequest,
    db: Session = Depends(get_db)
):

    # Step 1: Analyze the text
    result = analyze_text(request.text)

    # Step 2: Count detections
    detection_count = sum(
        item["matches_found"]
        for item in result["detections"]
    )

    # Step 3: Save each detection as a security event
    for detection in result["detections"]:

        security_event = SecurityEvent(
            data_type=detection["data_type"],
            action=result["action"],
            risk_level=result["risk_level"],
            destination_domain=request.destination_domain,
            destination_type=request.destination_type,
            detection_count=detection["matches_found"],
            safe_summary=result["safe_summary"],
            event_metadata={
                "source": "api_detection",
                "matches_found": detection["matches_found"]
            }
        )

        db.add(security_event)

    # Step 4: Commit to database
    if detection_count > 0:
        db.commit()

    # Step 5: Return result to frontend
    return {
        "destination_domain": request.destination_domain,
        "destination_type": request.destination_type,
        **result
    }