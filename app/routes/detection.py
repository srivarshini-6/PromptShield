from fastapi import APIRouter, Depends, File, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session
import tempfile
import shutil
import os
from collections import Counter

from app.services.detection_service import analyze_text
from app.database.database import get_db
from app.database.models import SecurityEvent

# Import fusion engine which is added to sys.path at startup
import fusion_engine_v3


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
    # Step 1: Analyze the text using promptshield-ocr integrated service
    result = analyze_text(request.text)

    # Step 2: Count detections
    detection_count = sum(
        item["matches_found"]
        for item in result.get("detections", [])
    )

    # Step 3: Save each detection as a security event
    for detection in result.get("detections", []):
        if detection.get("matches_found", 0) > 0:
            security_event = SecurityEvent(
                data_type=detection["data_type"],
                action=result.get("action", "allow"),
                risk_level=result.get("risk_level", "low"),
                destination_domain=request.destination_domain,
                destination_type=request.destination_type,
                detection_count=detection["matches_found"],
                safe_summary=result.get(
                    "safe_summary",
                    "Sensitive data analysis completed"
                ),
                event_metadata={
                    "source": "api_detection",
                    "matches_found": detection["matches_found"],
                    "raw_result": result.get("raw_fusion_result")
                }
            )
            db.add(security_event)

    # Step 4: Commit to database
    if detection_count > 0:
        db.commit()

    # Step 5: Determine policy
    if detection_count > 0:
        policy = "Sensitive Data Protection Policy"
    else:
        policy = "No Policy Triggered"

    # Step 6: Return frontend-friendly response
    return {
        "risk": result.get("risk_level", "low").upper(),
        "risk_level": result.get("risk_level", "low").upper(),
        "action": result.get("action", "allow"),
        "policy": policy,
        "message": result.get(
            "safe_summary",
            "Security analysis completed"
        ),
        "destination_domain": request.destination_domain,
        "destination_type": request.destination_type,
        "detection_count": detection_count,
        "detections": result.get("detections", [])
    }


@router.post("/image")
def detect_sensitive_image(
    file: UploadFile = File(...),
    destination_domain: str = "unknown",
    destination_type: str = "unknown",
    db: Session = Depends(get_db)
):
    """
    Analyzes uploaded image files using Tesseract OCR and the Fusion Engine V3
    to detect sensitive information embedded in documents or screenshots.
    """
    # Step 1: Write uploaded file to temporary path
    temp_dir = tempfile.gettempdir()
    temp_file_path = os.path.join(temp_dir, f"promptshield_upload_{file.filename}")
    
    try:
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Step 2: Run OCR + Fusion analysis
        fusion_result = fusion_engine_v3.analyze_image(temp_file_path)
    except Exception as e:
        return {
            "risk": "UNKNOWN",
            "risk_level": "UNKNOWN",
            "action": "error",
            "policy": "Error processing image",
            "message": f"Image processing failed: {str(e)}",
            "detection_count": 0,
            "detections": []
        }
    finally:
        # Cleanup temporary file
        if os.path.exists(temp_file_path):
            try:
                os.remove(temp_file_path)
            except Exception:
                pass

    # Step 3: Extract results
    action = fusion_result.get("decision", "ALLOW").lower()
    risk_level = fusion_result.get("risk_level", "LOW").lower()
    
    ocr_result = fusion_result.get("ocr", {})
    text_analysis = fusion_result.get("text_analysis") or {}
    detected_items = text_analysis.get("detected_items", [])
    
    # Group detections by type
    counts = Counter(item["type"].lower() for item in detected_items)
    detections = [
        {"data_type": data_type, "matches_found": count}
        for data_type, count in counts.items()
    ]
    
    detection_count = sum(item["matches_found"] for item in detections)
    
    # Determine safe summary
    if risk_level in ["low", "safe"]:
        safe_summary = "No sensitive data detected in image."
    elif risk_level == "medium":
        safe_summary = "Potential sensitive information detected in image."
    else:
        safe_summary = f"Sensitive data detected in image. Risk level: {risk_level.upper()}."

    # Save detections to database as security events
    for detection in detections:
        security_event = SecurityEvent(
            data_type=detection["data_type"],
            action=action,
            risk_level=risk_level,
            destination_domain=destination_domain,
            destination_type=destination_type,
            detection_count=detection["matches_found"],
            safe_summary=safe_summary,
            event_metadata={
                "source": "api_image_detection",
                "matches_found": detection["matches_found"],
                "ocr_confidence": ocr_result.get("confidence", 0),
                "cnn_document_type": fusion_result.get("cnn", {}).get("document_type"),
                "cnn_confidence": fusion_result.get("cnn", {}).get("confidence"),
                "raw_result": fusion_result
            }
        )
        db.add(security_event)
        
    # Commit to database
    if detection_count > 0:
        db.commit()
        policy = "Sensitive Data Protection Policy (OCR/Image)"
    else:
        policy = "No Policy Triggered"

    # Return response formatted for consistency
    return {
        "risk": risk_level.upper(),
        "risk_level": risk_level.upper(),
        "action": action,
        "policy": policy,
        "message": safe_summary,
        "destination_domain": destination_domain,
        "destination_type": destination_type,
        "detection_count": detection_count,
        "detections": detections,
        "extracted_text": ocr_result.get("extracted_text", ""),
        "ocr_confidence": ocr_result.get("confidence", 0),
        "cnn_document_type": fusion_result.get("cnn", {}).get("document_type"),
        "raw_fusion_result": fusion_result
    }