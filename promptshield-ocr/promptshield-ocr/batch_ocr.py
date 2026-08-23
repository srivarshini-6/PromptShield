from pathlib import Path
import json

from ocr_engine import extract_text_with_confidence
from sensitive_detector import detect_sensitive_information
from risk_engine import calculate_risk


# ============================================================
# PATH CONFIGURATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

IMAGE_FOLDER = (
    BASE_DIR
    / "sample_images"
)

OUTPUT_DIR = (
    BASE_DIR
    / "output"
)


OUTPUT_DIR.mkdir(exist_ok=True)


# ============================================================
# SUPPORTED IMAGE FORMATS
# ============================================================

SUPPORTED_EXTENSIONS = {

    ".png",
    ".jpg",
    ".jpeg",
    ".bmp",
    ".webp"
}


# ============================================================
# FIND IMAGES
# ============================================================

images = [

    file

    for file in IMAGE_FOLDER.iterdir()

    if file.suffix.lower()
    in SUPPORTED_EXTENSIONS
]


# ============================================================
# START BATCH ANALYSIS
# ============================================================

print("\n" + "=" * 70)

print("PROMPTSHIELD BATCH OCR SECURITY ANALYSIS")

print("=" * 70)


print(
    f"\nImages found: {len(images)}"
)


all_results = []


# ============================================================
# PROCESS EVERY IMAGE
# ============================================================

for index, image_path in enumerate(images, start=1):

    print("\n" + "-" * 70)

    print(
        f"IMAGE {index}/{len(images)}"
    )

    print(
        f"File: {image_path.name}"
    )

    print("-" * 70)


    # --------------------------------------------------------
    # OCR
    # --------------------------------------------------------

    ocr_result = extract_text_with_confidence(
        str(image_path)
    )


    if not ocr_result["success"]:

        print("OCR FAILED")

        print(
            ocr_result["error"]
        )


        all_results.append({

            "file": image_path.name,

            "success": False,

            "error": ocr_result["error"]
        })


        continue


    extracted_text = (
        ocr_result["extracted_text"]
    )


    print("OCR: SUCCESS")

    print(
        f"OCR Confidence: "
        f"{ocr_result['ocr_confidence']}%"
    )


    # --------------------------------------------------------
    # SENSITIVE DETECTION
    # --------------------------------------------------------

    detected_items = (
        detect_sensitive_information(
            extracted_text
        )
    )


    print(
        f"Sensitive items found: "
        f"{len(detected_items)}"
    )


    # --------------------------------------------------------
    # RISK CALCULATION
    # --------------------------------------------------------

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


    # --------------------------------------------------------
    # SAVE RESULT
    # --------------------------------------------------------

    result = {

        "file": image_path.name,

        "success": True,

        "ocr_confidence":
            ocr_result["ocr_confidence"],

        "extracted_text":
            extracted_text,

        "detected_items":
            detected_items,

        "risk_score":
            risk_result["risk_score"],

        "risk_level":
            risk_result["risk_level"]
    }


    all_results.append(
        result
    )


# ============================================================
# SAVE RESULTS
# ============================================================

output_file = (
    OUTPUT_DIR
    / "batch_analysis.json"
)


with open(
    output_file,
    "w",
    encoding="utf-8"
) as file:

    json.dump(

        all_results,

        file,

        indent=4,

        ensure_ascii=False
    )


print("\n" + "=" * 70)

print("BATCH ANALYSIS COMPLETE")

print("=" * 70)


print(
    f"\nResults saved to:\n"
    f"{output_file}"
)