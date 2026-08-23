# ============================================================
# PROMPTSHIELD FUSION ENGINE V3
# OCR + 2D CNN + TEXT CNN + SENSITIVE DETECTOR + RISK ENGINE
# ============================================================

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

from text_classifier_v2_1 import (
    classify_text
)

from cnn_image_engine import (
    classify_image
)


# ============================================================
# PROJECT PATH
# ============================================================

BASE_DIR = (
    Path(__file__).resolve().parent
)


# ============================================================
# DECISION THRESHOLDS
# ============================================================

BLOCK_THRESHOLD = 80.0

WARN_THRESHOLD = 50.0

MASK_THRESHOLD = 30.0


# ============================================================
# CRITICAL DATA TYPES
# ============================================================

CRITICAL_TYPES = {

    "API_KEY",

    "AWS_KEY",

    "PASSWORD",

    "SECRET_TOKEN",

    "CREDIT_CARD",

    "BANK_ACCOUNT",

    "PERSONAL_ID"
}


# ============================================================
# DOCUMENT CONTEXT
# ============================================================

HIGH_RISK_DOCUMENT_CONTEXT = {

    "bank",

    "bank_statement",

    "credit_card",

    "login",

    "security_alert",

    "tax",

    "identity",

    "passport",

    "invoice",

    "medical",

    "confidential",

    "financial"
}


# ============================================================
# DOCUMENT CONTEXT BONUS
# ============================================================

def document_context_bonus(
    document_type
):

    if not document_type:

        return 0.0


    normalized = (
        str(
            document_type
        )
        .lower()
        .replace(
            "-",
            "_"
        )
        .replace(
            " ",
            "_"
        )
    )


    for keyword in (
        HIGH_RISK_DOCUMENT_CONTEXT
    ):

        if keyword in normalized:

            return 10.0


    return 0.0


# ============================================================
# DECISION ENGINE
# ============================================================

def decide_action(
    risk_score,
    predicted_type,
    detected_items
):

    normalized_type = (

        str(
            predicted_type
        ).upper()

        if predicted_type

        else ""

    )


    # --------------------------------------------------------
    # Critical classifier result
    # --------------------------------------------------------

    if (

        normalized_type
        in
        CRITICAL_TYPES

        and

        risk_score >= 70.0

    ):

        return "BLOCK"


    # --------------------------------------------------------
    # Critical rule detector
    # --------------------------------------------------------

    for item in (
        detected_items
    ):

        severity = (
            str(
                item.get(
                    "severity",
                    ""
                )
            )
            .upper()
        )


        if severity == "CRITICAL":

            return "BLOCK"


    # --------------------------------------------------------
    # Numeric decision
    # --------------------------------------------------------

    if (
        risk_score
        >=
        BLOCK_THRESHOLD
    ):

        return "BLOCK"


    if (
        risk_score
        >=
        WARN_THRESHOLD
    ):

        return "WARN"


    if (
        risk_score
        >=
        MASK_THRESHOLD
    ):

        return "MASK"


    return "ALLOW"


# ============================================================
# RISK LEVEL
# ============================================================

def get_risk_level(
    score
):

    if score >= 80:

        return "CRITICAL"


    if score >= 60:

        return "HIGH"


    if score >= 30:

        return "MEDIUM"


    return "LOW"


# ============================================================
# TEXT ANALYSIS
# ============================================================

def analyze_text(
    text
):

    text = str(
        text
    )


    # --------------------------------------------------------
    # Engine 1
    # Sensitive detector
    # --------------------------------------------------------

    detected_items = (
        detect_sensitive_information(
            text
        )
    )


    # --------------------------------------------------------
    # Engine 2
    # Existing risk engine
    # --------------------------------------------------------

    risk_result = (
        calculate_risk(
            detected_items
        )
    )


    detector_score = float(
        risk_result.get(
            "risk_score",
            0
        )
    )


    # --------------------------------------------------------
    # Engine 3
    # Text CNN V2
    # --------------------------------------------------------

    try:

        text_model_result = (
            classify_text(
                text
            )
        )

        text_model_error = None

    except Exception as error:

        text_model_result = {

            "engine":
                "TEXT_CNN_V2",

            "success":
                False,

            "type":
                None,

            "confidence":
                0.0,

            "confidence_percent":
                0.0,

            "error":
                str(error)
        }

        text_model_error = str(
            error
        )


    text_prediction = (
        text_model_result.get(
            "type"
        )
    )


    text_confidence = float(
        text_model_result.get(
            "confidence",
            0.0
        )
    )


    text_score = (
        text_confidence
        * 100.0
    )


    # --------------------------------------------------------
    # Fusion of text detector + ML
    # --------------------------------------------------------

    fused_score = max(
        detector_score,
        text_score
    )


    # --------------------------------------------------------
    # Final decision
    # --------------------------------------------------------

    final_decision = (
        decide_action(
            fused_score,
            text_prediction,
            detected_items
        )
    )


    return {

        "input_type":
            "TEXT",

        "decision":
            final_decision,

        "risk_score":
            round(
                fused_score,
                2
            ),

        "risk_level":
            get_risk_level(
                fused_score
            ),

        "detector_score":
            round(
                detector_score,
                2
            ),

        "text_classifier_score":
            round(
                text_score,
                2
            ),

        "text_classifier":
            text_model_result,

        "detected_items":
            detected_items,

        "risk_engine":
            risk_result,

        "error":
            text_model_error
    }


# ============================================================
# IMAGE ANALYSIS
# ============================================================

def analyze_image(
    image_path
):

    image_path = Path(
        image_path
    )


    # --------------------------------------------------------
    # Image existence
    # --------------------------------------------------------

    if not image_path.exists():

        return {

            "input_type":
                "IMAGE",

            "decision":
                "WARN",

            "risk_score":
                0.0,

            "risk_level":
                "UNKNOWN",

            "error":
                f"Image not found: {image_path}"

        }


    # ========================================================
    # ENGINE A
    # 2D CNN
    # ========================================================

    try:

        cnn_result = (
            classify_image(
                str(image_path)
            )
        )

        cnn_error = None

    except Exception as error:

        cnn_result = {

            "available":
                False,

            "models":
                [],

            "final_prediction":
                None,

            "final_confidence":
                0.0,

            "final_confidence_percent":
                0.0,

            "agreement":
                False
        }

        cnn_error = str(
            error
        )


    document_type = (
        cnn_result.get(
            "final_prediction"
        )
    )


    cnn_confidence = float(
        cnn_result.get(
            "final_confidence",
            0.0
        )
    )


    # ========================================================
    # ENGINE B
    # OCR
    # ========================================================

    try:

        ocr_result = (
            extract_text_with_confidence(
                str(image_path)
            )
        )

        ocr_error = None

    except Exception as error:

        ocr_result = {

            "success":
                False,

            "extracted_text":
                "",

            "ocr_confidence":
                0.0,

            "error":
                str(error)
        }

        ocr_error = str(
            error
        )


    # --------------------------------------------------------
    # OCR failed
    # --------------------------------------------------------

    if not ocr_result.get(
        "success",
        False
    ):

        return {

            "input_type":
                "IMAGE",

            "decision":
                "WARN",

            "risk_score":
                0.0,

            "risk_level":
                "UNKNOWN",

            "cnn":
                cnn_result,

            "ocr":
                ocr_result,

            "text_analysis":
                None,

            "error":
                ocr_result.get(
                    "error"
                )
        }


    extracted_text = (
        ocr_result.get(
            "extracted_text",
            ""
        )
    )


    ocr_confidence = float(
        ocr_result.get(
            "ocr_confidence",
            0.0
        )
    )


    # ========================================================
    # ENGINE C
    # TEXT CNN + DETECTOR + RISK
    # ========================================================

    text_result = (
        analyze_text(
            extracted_text
        )
    )


    text_score = float(
        text_result.get(
            "risk_score",
            0.0
        )
    )


    # ========================================================
    # ENGINE D
    # DOCUMENT CONTEXT
    # ========================================================

    context_bonus = (
        document_context_bonus(
            document_type
        )
    )


    # --------------------------------------------------------
    # Important:
    #
    # document type alone does NOT block the user.
    #
    # It only adds context to already sensitive evidence.
    # --------------------------------------------------------

    if (
        context_bonus > 0
        and
        text_score > 0
    ):

        final_score = min(
            100.0,
            text_score
            + context_bonus
        )

    else:

        final_score = text_score


    # ========================================================
    # LOW OCR CONFIDENCE SAFETY
    # ========================================================

    if (

        ocr_confidence < 40.0

        and

        final_score < 80.0

    ):

        final_decision = "WARN"

    else:

        final_decision = (
            decide_action(
                final_score,

                text_result[
                    "text_classifier"
                ].get(
                    "type"
                ),

                text_result[
                    "detected_items"
                ]
            )
        )


    # ========================================================
    # FINAL IMAGE RESULT
    # ========================================================

    return {

        "input_type":
            "IMAGE",

        "decision":
            final_decision,

        "risk_score":
            round(
                final_score,
                2
            ),

        "risk_level":
            get_risk_level(
                final_score
            ),

        "cnn":
            {

                "available":
                    cnn_result.get(
                        "available"
                    ),

                "document_type":
                    document_type,

                "confidence":
                    round(
                        cnn_confidence
                        * 100,
                        2
                    ),

                "agreement":
                    cnn_result.get(
                        "agreement"
                    ),

                "models":
                    cnn_result.get(
                        "models",
                        []
                    ),

                "error":
                    cnn_error
            },

        "ocr":
            {

                "success":
                    True,

                "confidence":
                    ocr_confidence,

                "extracted_text":
                    extracted_text,

                "error":
                    ocr_error
            },

        "text_analysis":
            text_result,

        "context_bonus":
            context_bonus
    }


# ============================================================
# UNIVERSAL ENTRY POINT
# ============================================================

def analyze_input(
    data,
    input_type="TEXT"
):

    normalized_type = (
        str(
            input_type
        )
        .upper()
    )


    if normalized_type == "IMAGE":

        return analyze_image(
            data
        )


    return analyze_text(
        data
    )


# ============================================================
# PRINT TEXT RESULT
# ============================================================

def print_text_result(
    result
):

    print(
        "\n"
        + "=" * 70
    )

    print(
        "TEXT FUSION RESULT"
    )

    print(
        "=" * 70
    )


    print(
        "\nDecision:",
        result[
            "decision"
        ]
    )


    print(
        "Risk score:",
        result[
            "risk_score"
        ]
    )


    print(
        "Risk level:",
        result[
            "risk_level"
        ]
    )


    print(
        "\nDetector score:",
        result[
            "detector_score"
        ]
    )


    print(
        "Text CNN score:",
        result[
            "text_classifier_score"
        ]
    )


    print(
        "\nTEXT CNN"
    )

    print(
        "-" * 70
    )


    print(
        "Type:",
        result[
            "text_classifier"
        ].get(
            "type"
        )
    )


    print(
        "Confidence:",
        result[
            "text_classifier"
        ].get(
            "confidence_percent",
            0
        ),
        "%"
    )


    print(
        "\nSENSITIVE ITEMS"
    )

    print(
        "-" * 70
    )


    detected_items = (
        result[
            "detected_items"
        ]
    )


    if not detected_items:

        print(
            "No sensitive items detected."
        )

    else:

        for item in detected_items:

            print(
                item
            )


# ============================================================
# PRINT IMAGE RESULT
# ============================================================

def print_image_result(
    result
):

    print(
        "\n"
        + "=" * 70
    )

    print(
        "IMAGE FUSION RESULT"
    )

    print(
        "=" * 70
    )


    print(
        "\nFINAL DECISION:"
    )

    print(
        result[
            "decision"
        ]
    )


    print(
        "\nFINAL RISK SCORE:"
    )

    print(
        result[
            "risk_score"
        ]
    )


    print(
        "\nFINAL RISK LEVEL:"
    )

    print(
        result[
            "risk_level"
        ]
    )


    # ========================================================
    # CNN
    # ========================================================

    print(
        "\n"
        + "-" * 70
    )

    print(
        "2D CNN IMAGE ANALYSIS"
    )

    print(
        "-" * 70
    )


    cnn = (
        result[
            "cnn"
        ]
    )


    print(
        "Available:",
        cnn.get(
            "available"
        )
    )


    print(
        "Document type:",
        cnn.get(
            "document_type"
        )
    )


    print(
        "Confidence:",
        cnn.get(
            "confidence"
        ),
        "%"
    )


    print(
        "Model agreement:",
        cnn.get(
            "agreement"
        )
    )


    if not cnn.get(
        "available"
    ):

        print(
            "CNN models are not installed yet."
        )

        print(
            "Waiting for Google Colab .keras files."
        )


    else:

        for model in (
            cnn.get(
                "models",
                []
            )
        ):

            print(
                "\nEngine:",
                model.get(
                    "engine"
                )
            )

            print(
                "Prediction:",
                model.get(
                    "prediction"
                )
            )

            print(
                "Confidence:",
                model.get(
                    "confidence_percent"
                ),
                "%"
            )


    # ========================================================
    # OCR
    # ========================================================

    print(
        "\n"
        + "-" * 70
    )

    print(
        "OCR ANALYSIS"
    )

    print(
        "-" * 70
    )


    ocr = (
        result[
            "ocr"
        ]
    )


    print(
        "OCR success:",
        ocr.get(
            "success"
        )
    )


    print(
        "OCR confidence:",
        ocr.get(
            "confidence"
        ),
        "%"
    )


    print(
        "\nOCR EXTRACTED TEXT:"
    )

    print(
        "-" * 70
    )


    print(
        ocr.get(
            "extracted_text"
        )
    )


    # ========================================================
    # TEXT CNN
    # ========================================================

    print(
        "\n"
        + "-" * 70
    )

    print(
        "TEXT CNN ANALYSIS"
    )

    print(
        "-" * 70
    )


    text_analysis = (
        result[
            "text_analysis"
        ]
    )


    text_classifier = (
        text_analysis[
            "text_classifier"
        ]
    )


    print(
        "Detected type:",
        text_classifier.get(
            "type"
        )
    )


    print(
        "Confidence:",
        text_classifier.get(
            "confidence_percent",
            0
        ),
        "%"
    )


    # ========================================================
    # SENSITIVE DETECTOR
    # ========================================================

    print(
        "\n"
        + "-" * 70
    )

    print(
        "SENSITIVE DETECTOR"
    )

    print(
        "-" * 70
    )


    detected_items = (
        text_analysis[
            "detected_items"
        ]
    )


    if not detected_items:

        print(
            "No sensitive information detected."
        )

    else:

        for item in detected_items:

            print(
                item
            )


    # ========================================================
    # CONTEXT
    # ========================================================

    print(
        "\n"
        + "-" * 70
    )

    print(
        "DOCUMENT CONTEXT"
    )

    print(
        "-" * 70
    )


    print(
        "Context bonus:",
        result[
            "context_bonus"
        ]
    )


# ============================================================
# MAIN TEST
# ============================================================

if __name__ == "__main__":

    print(
        "\n"
        + "=" * 70
    )

    print(
        "PROMPTSHIELD FUSION ENGINE V3"
    )

    print(
        "=" * 70
    )


    # ========================================================
    # TEXT TEST
    # ========================================================

    sample_text = """
    We are debugging the production database.

    Password: DemoPassword123!

    API Key:
    sk-test-PROMPTSHIELD-DEMO-123456789

    """


    try:

        text_result = (
            analyze_text(
                sample_text
            )
        )


        print_text_result(
            text_result
        )


    except Exception as error:

        print(
            "\nTEXT FUSION ERROR:"
        )

        print(
            type(error).__name__
        )

        print(
            str(error)
        )


    # ========================================================
    # IMAGE TEST
    # ========================================================

    sample_image = (
        BASE_DIR
        / "sample_images"
        / "promptshield_sensitive_ocr_test.png"
    )


    print(
        "\n"
        + "=" * 70
    )

    print(
        "IMAGE FUSION TEST"
    )

    print(
        "=" * 70
    )


    if not sample_image.exists():

        print(
            "\nSample image not found:"
        )

        print(
            sample_image
        )

    else:

        try:

            image_result = (
                analyze_image(
                    sample_image
                )
            )


            print_image_result(
                image_result
            )


        except Exception as error:

            print(
                "\nIMAGE FUSION ERROR:"
            )

            print(
                type(error).__name__
            )

            print(
                str(error)
            )


    print(
        "\n"
        + "=" * 70
    )

    print(
        "PROMPTSHIELD FUSION TEST COMPLETE"
    )

    print(
        "=" * 70
    )