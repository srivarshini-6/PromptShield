import sys
from collections import Counter
import logging

logger = logging.getLogger("promptshield.detection_service")

# Import the fusion engine. It should be available via sys.path configured in main.py.
try:
    import fusion_engine_v3
except ImportError:
    # Fallback to absolute path import just in case
    import os
    ocr_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "promptshield-ocr", "promptshield-ocr")
    if ocr_dir not in sys.path:
        sys.path.insert(0, ocr_dir)
    import fusion_engine_v3


def analyze_text(text: str):
    """
    Analyzes input text using the advanced PromptShield Fusion Engine V3.
    Integrates both regex pattern detectors and ML-based text classifiers.
    """
    try:
        fusion_result = fusion_engine_v3.analyze_text(text)
    except Exception as e:
        logger.error(f"Error in fusion engine analyze_text: {e}")
        # Fallback return in case of catastrophic engine failure
        return {
            "risk_level": "low",
            "action": "allow",
            "detections": [],
            "safe_summary": f"Security analysis bypassed due to error: {e}"
        }

    # Extract results
    engine_decision = fusion_result.get("decision", "ALLOW").lower()
    risk_level_str = fusion_result.get("risk_level", "LOW").lower()
    
    # Construct detections list by counting occurrences of each type
    detected_items = fusion_result.get("detected_items", [])
    counts = Counter(item["type"].lower() for item in detected_items)
    
    detections = [
        {"data_type": data_type, "matches_found": count}
        for data_type, count in counts.items()
    ]
    
    # If ML classifier detected a type that is not in regex findings, add it with count 1
    ml_classifier = fusion_result.get("text_classifier", {})
    if ml_classifier.get("success"):
        ml_type = ml_classifier.get("type")
        if ml_type and ml_type.upper() != "SAFE":
            ml_type_lower = ml_type.lower()
            if ml_type_lower not in counts:
                detections.append({"data_type": ml_type_lower, "matches_found": 1})

    # Determine safe summary
    if risk_level_str in ["low", "safe"]:
        safe_summary = "No sensitive data detected."
    elif risk_level_str == "medium":
        safe_summary = "Potential sensitive information detected."
    else:
        safe_summary = f"Sensitive data detected. Risk level: {risk_level_str.upper()}."

    # Return unified response
    return {
        "risk_level": risk_level_str,
        "action": engine_decision,
        "detections": detections,
        "safe_summary": safe_summary,
        "raw_fusion_result": fusion_result  # Keep metadata for advanced logging
    }