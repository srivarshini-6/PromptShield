from pathlib import Path

from ocr_engine import extract_text_with_confidence
from sensitive_detector import detect_sensitive_information
from risk_engine import calculate_risk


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
# START PIPELINE
# ============================================================

print("\n" + "=" * 70)
print("PROMPTSHIELD COMPLETE OCR SECURITY PIPELINE")
print("=" * 70)


# ------------------------------------------------------------
# STEP 1: OCR
# ------------------------------------------------------------

print("\n[STEP 1] Running OCR...")


ocr_result = extract_text_with_confidence(
    str(IMAGE_PATH)
)


if not ocr_result["success"]:

    print("\nPIPELINE STATUS: FAILED")
    print(ocr_result["error"])

    exit()


extracted_text = ocr_result[
    "extracted_text"
]


print("OCR: SUCCESS")

print(
    f"OCR Confidence: "
    f"{ocr_result['ocr_confidence']}%"
)


# ------------------------------------------------------------
# STEP 2: SENSITIVE DATA DETECTION
# ------------------------------------------------------------

print("\n[STEP 2] Detecting sensitive information...")


detected_items = detect_sensitive_information(
    extracted_text
)


print(
    f"Sensitive items found: "
    f"{len(detected_items)}"
)


# ------------------------------------------------------------
# STEP 3: RISK CALCULATION
# ------------------------------------------------------------

print("\n[STEP 3] Calculating risk score...")


risk_result = calculate_risk(
    detected_items
)


# ------------------------------------------------------------
# FINAL RESULT
# ------------------------------------------------------------

print("\n" + "=" * 70)
print("FINAL SECURITY ANALYSIS")
print("=" * 70)


print("\nEXTRACTED TEXT:")
print("-" * 70)

print(extracted_text)


print("\nDETECTED SENSITIVE INFORMATION:")
print("-" * 70)


if detected_items:

    for item in detected_items:

        print(
            f"[{item['severity']}] "
            f"{item['type'].upper()}: "
            f"{item['value']}"
        )

else:

    print("No sensitive information detected.")


print("\nRISK ASSESSMENT:")
print("-" * 70)

print(
    f"Risk Score: "
    f"{risk_result['risk_score']}/100"
)

print(
    f"Risk Level: "
    f"{risk_result['risk_level']}"
)


print("\n" + "=" * 70)
print("PIPELINE STATUS: COMPLETE")
print("=" * 70)