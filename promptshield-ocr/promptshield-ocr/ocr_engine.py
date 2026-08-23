import os
import cv2
import pytesseract


# ============================================================
# TESSERACT CONFIGURATION
# ============================================================

TESSERACT_PATH = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


# Check if Tesseract is available on this system
TESSERACT_AVAILABLE = os.path.exists(TESSERACT_PATH)

if TESSERACT_AVAILABLE:

    pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH



# ============================================================
# IMAGE PREPROCESSING
# ============================================================

def preprocess_image(image):

    gray_image = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2GRAY
    )

    gray_image = cv2.resize(
        gray_image,
        None,
        fx=1.5,
        fy=1.5,
        interpolation=cv2.INTER_CUBIC
    )

    processed_image = cv2.GaussianBlur(
        gray_image,
        (3, 3),
        0
    )

    return processed_image


# ============================================================
# OCR ENGINE
# ============================================================

def extract_text_with_confidence(image_path):

    try:

        if not TESSERACT_AVAILABLE:

            return {
                "success": False,
                "extracted_text": "",
                "ocr_confidence": 0,
                "error": f"Tesseract executable not found at: {TESSERACT_PATH}. Please install Tesseract OCR."
            }


        if not os.path.exists(image_path):

            return {
                "success": False,
                "extracted_text": "",
                "ocr_confidence": 0,
                "error": f"Image not found: {image_path}"
            }


        image = cv2.imread(image_path)


        if image is None:

            return {
                "success": False,
                "extracted_text": "",
                "ocr_confidence": 0,
                "error": "Unable to read image"
            }


        # Preprocess image
        processed_image = preprocess_image(image)


        # Extract text
        extracted_text = pytesseract.image_to_string(
            processed_image,
            config="--psm 6"
        )


        # Extract confidence
        data = pytesseract.image_to_data(
            processed_image,
            output_type=pytesseract.Output.DICT,
            config="--psm 6"
        )


        confidences = []


        for confidence in data["conf"]:

            try:

                confidence_value = float(confidence)

                if confidence_value >= 0:

                    confidences.append(confidence_value)

            except ValueError:

                continue


        if confidences:

            average_confidence = (
                sum(confidences)
                / len(confidences)
            )

        else:

            average_confidence = 0


        return {

            "success": True,

            "extracted_text": extracted_text.strip(),

            "ocr_confidence": round(
                average_confidence,
                2
            ),

            "error": None
        }


    except Exception as error:

        return {

            "success": False,

            "extracted_text": "",

            "ocr_confidence": 0,

            "error": str(error)
        }