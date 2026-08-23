from pathlib import Path
from ocr_engine import extract_text_with_confidence


# ============================================================
# PROJECT PATH CONFIGURATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

IMAGE_PATH = (
    BASE_DIR
    / "sample_images"
    / "promptshield_sensitive_ocr_test.png"
)


# ============================================================
# OCR TEST
# ============================================================

print("\n" + "=" * 60)
print("PROMPTSHIELD OCR TEST")
print("=" * 60)

print(f"\nProject directory: {BASE_DIR}")
print(f"Image path: {IMAGE_PATH}")
print(f"Image exists: {IMAGE_PATH.exists()}")


# Check image before OCR starts
if not IMAGE_PATH.exists():

    print("\nOCR STATUS: FAILED")
    print("\nERROR:")
    print("Test image was not found.")

    print(f"\nExpected location:")
    print(IMAGE_PATH)

    print("\nContents of sample_images folder:")

    sample_folder = BASE_DIR / "sample_images"

    if sample_folder.exists():

        for file in sample_folder.iterdir():
            print(f" - {file.name}")

    else:
        print("sample_images folder does not exist.")

else:

    print("\nImage found successfully.")
    print("\nStarting OCR...\n")

    result = extract_text_with_confidence(str(IMAGE_PATH))

    print("=" * 60)

    if result["success"]:

        print("OCR STATUS: SUCCESS")

        print("\nEXTRACTED TEXT:")
        print("-" * 60)
        print(result["extracted_text"])

        print("-" * 60)
        print(f"\nOCR CONFIDENCE: {result['ocr_confidence']}%")

    else:

        print("OCR STATUS: FAILED")

        print("\nERROR:")
        print(result["error"])

    print("=" * 60)