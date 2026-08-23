from pathlib import Path


from ocr_engine import (
    extract_text_with_confidence
)


from sensitive_detector import (
    detect_sensitive_information
)


from risk_engine import (
    calculate_risk
)


from image_classifier import (
    load_cnn_model,
    classify_image
)


from fusion_engine_v2 import (
    fuse_security_results
)


# ============================================================
# PATH CONFIGURATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent


IMAGE_PATH = (

    BASE_DIR

    / "sample_images"

    / "promptshield_sensitive_ocr_test.png"

)


# ============================================================
# START SYSTEM
# ============================================================

print("\n" + "=" * 70)

print("PROMPTSHIELD COMPLETE FUSION PIPELINE V2")

print("=" * 70)


# ============================================================
# LOAD CNN
# ============================================================

print(
    "\n[INITIALIZATION] Loading CNN model..."
)


load_cnn_model()


# ============================================================
# STEP 1: OCR
# ============================================================

print(
    "\n[STEP 1] Running OCR..."
)


ocr_result = extract_text_with_confidence(
    str(IMAGE_PATH)
)


if not ocr_result["success"]:

    print("\nOCR FAILED")

    print(
        ocr_result["error"]
    )

    exit()


print("OCR: SUCCESS")

print(
    f"OCR Confidence: "
    f"{ocr_result['ocr_confidence']}%"
)


# ============================================================
# STEP 2: SENSITIVE DATA DETECTION
# ============================================================

print(
    "\n[STEP 2] Detecting sensitive information..."
)


extracted_text = (
    ocr_result["extracted_text"]
)


detected_items = (
    detect_sensitive_information(
        extracted_text
    )
)


print(
    f"Sensitive items found: "
    f"{len(detected_items)}"
)


# ============================================================
# STEP 3: RISK ENGINE
# ============================================================

print(
    "\n[STEP 3] Calculating risk..."
)


risk_result = calculate_risk(
    detected_items
)


print(
    f"Risk Score: "
    f"{risk_result['risk_score']}/100"
)


print(
    f"Risk Level: "
    f"{risk_result['risk_level']}"
)


# ============================================================
# STEP 4: CNN CLASSIFICATION
# ============================================================

print(
    "\n[STEP 4] Classifying image with CNN..."
)


cnn_result = classify_image(
    str(IMAGE_PATH)
)


if cnn_result["success"]:

    print(
        f"Document Type: "
        f"{cnn_result['predicted_class']}"
    )


    print(
        f"CNN Confidence: "
        f"{cnn_result['confidence']}%"
    )


else:

    print(
        "CNN Classification Failed"
    )

    print(
        cnn_result["error"]
    )


# ============================================================
# STEP 5: FUSION ENGINE V2
# ============================================================

print(
    "\n[STEP 5] Running Fusion Engine V2..."
)


fusion_result = fuse_security_results(

    ocr_result,

    detected_items,

    risk_result,

    cnn_result
)


# ============================================================
# FINAL RESULT
# ============================================================

print("\n" + "=" * 70)

print("FINAL PROMPTSHIELD SECURITY RESULT")

print("=" * 70)


print("\nOCR ANALYSIS")

print(
    f"Confidence: "
    f"{fusion_result['ocr_analysis']['ocr_confidence']}%"
)


print("\nSENSITIVE DATA")

print(
    f"Items Found: "
    f"{fusion_result['sensitive_data_analysis']['items_found']}"
)


print("\nRISK ANALYSIS")

print(
    f"Risk Score: "
    f"{fusion_result['risk_analysis']['risk_score']}/100"
)


print(
    f"Risk Level: "
    f"{fusion_result['risk_analysis']['risk_level']}"
)


print("\nCNN ANALYSIS")

print(
    f"Document Type: "
    f"{fusion_result['cnn_analysis']['document_type']}"
)


print(
    f"CNN Confidence: "
    f"{fusion_result['cnn_analysis']['cnn_confidence']}%"
)


print("\nFUSION RESULT")

print(
    f"Fusion Score: "
    f"{fusion_result['fusion_score']}/100"
)


print(
    f"Security Level: "
    f"{fusion_result['final_security_level']}"
)


print(
    f"FINAL DECISION: "
    f"{fusion_result['final_decision']}"
)


print("\n" + "=" * 70)

print("PROMPTSHIELD ANALYSIS COMPLETE")

print("=" * 70)