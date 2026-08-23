# ============================================================
# PROMPTSHIELD TEXT CLASSIFIER V2
# INFERENCE ENGINE
# ============================================================

from pathlib import Path
import json

import numpy as np

# Try importing tensorflow, handling load/DLL failures gracefully
try:
    import tensorflow as tf
    TENSORFLOW_AVAILABLE = True
except (ImportError, ModuleNotFoundError) as e:
    import sys
    print(f"WARNING: TensorFlow could not be imported. ML text classification will be disabled. Error: {e}", file=sys.stderr)
    tf = None
    TENSORFLOW_AVAILABLE = False



# ============================================================
# PROJECT PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    BASE_DIR
    / "models"
    / "promptshield_text_classifier_v2_1.keras"
)

LABEL_PATH = (
    BASE_DIR
    / "models"
    / "text_label_classes_v2_1.json"
)


# ============================================================
# MODEL CACHE
# ============================================================

_model = None
_labels = None


# ============================================================
# LOAD MODEL
# ============================================================

def load_text_model():

    global _model
    global _labels

    if not TENSORFLOW_AVAILABLE:
        raise RuntimeError("TensorFlow is not available on this system.")


    # --------------------------------------------------------
    # Return cached model
    # --------------------------------------------------------

    if _model is not None and _labels is not None:

        return _model, _labels


    # --------------------------------------------------------
    # Model existence check
    # --------------------------------------------------------

    if not MODEL_PATH.exists():

        raise FileNotFoundError(
            "\nPromptShield V2 text model not found.\n\n"
            f"Expected model:\n{MODEL_PATH}\n\n"
            "Run train_text_model_v2.py first."
        )


    # --------------------------------------------------------
    # Label existence check
    # --------------------------------------------------------

    if not LABEL_PATH.exists():

        raise FileNotFoundError(
            "\nPromptShield V2 label file not found.\n\n"
            f"Expected labels:\n{LABEL_PATH}"
        )


    # --------------------------------------------------------
    # Load Keras model
    # --------------------------------------------------------

    print(
        "\nLoading PromptShield Text CNN V2..."
    )

    _model = tf.keras.models.load_model(
        MODEL_PATH
    )


    # --------------------------------------------------------
    # Load class names
    # --------------------------------------------------------

    with open(
        LABEL_PATH,
        "r",
        encoding="utf-8"
    ) as file:

        _labels = json.load(file)


    print(
        "Text V2 model loaded successfully."
    )


    # --------------------------------------------------------
    # Model information
    # --------------------------------------------------------

    print(
        "\nTEXT MODEL INFORMATION"
    )

    print(
        "-" * 60
    )

    print(
        "Model path:",
        MODEL_PATH
    )

    print(
        "Model input:",
        _model.input_shape
    )

    print(
        "Model output:",
        _model.output_shape
    )

    print(
        "Number of classes:",
        len(_labels)
    )

    print(
        "Classes:",
        _labels
    )


    return _model, _labels


# ============================================================
# CLASSIFY TEXT
# ============================================================

def classify_text(text):

    if not TENSORFLOW_AVAILABLE:
        return {
            "engine": "TEXT_CNN_V2",
            "success": False,
            "type": None,
            "class_index": -1,
            "confidence": 0.0,
            "confidence_percent": 0.0,
            "top_predictions": [],
            "error": "TensorFlow not available on this system."
        }

    model, labels = load_text_model()



    # --------------------------------------------------------
    # Normalize input
    # --------------------------------------------------------

    if text is None:

        text = ""

    text = str(text)


    # --------------------------------------------------------
    # IMPORTANT FIX
    # --------------------------------------------------------
    #
    # DO NOT use:
    #
    # np.array([text])
    #
    # because Keras may receive dtype '<U...' / str.
    #
    # The model was trained using tf.string.
    #
    # --------------------------------------------------------

    input_tensor = tf.convert_to_tensor(
        [text],
        dtype=tf.string
    )


    # --------------------------------------------------------
    # Prediction
    # --------------------------------------------------------

    probabilities = (
        model.predict(
            input_tensor,
            verbose=0
        )[0]
    )


    # --------------------------------------------------------
    # Prediction index
    # --------------------------------------------------------

    predicted_index = int(
        np.argmax(
            probabilities
        )
    )


    # --------------------------------------------------------
    # Confidence
    # --------------------------------------------------------

    confidence = float(
        probabilities[
            predicted_index
        ]
    )


    # --------------------------------------------------------
    # Predicted label
    # --------------------------------------------------------

    predicted_type = labels[
        predicted_index
    ]


    # --------------------------------------------------------
    # Top predictions
    # --------------------------------------------------------

    sorted_indices = np.argsort(
        probabilities
    )[::-1]
    

    top_predictions = []

    for index in sorted_indices[:5]:

        top_predictions.append(
            {
                "type": labels[
                    int(index)
                ],
                "confidence": round(
                    float(
                        probabilities[index]
                    ),
                    4
                ),
                "confidence_percent": round(
                    float(
                        probabilities[index]
                    ) * 100,
                    2
                )
            }
        )


    # --------------------------------------------------------
    # Result
    # --------------------------------------------------------

    return {

        "engine":
            "TEXT_CNN_V2",

        "success":
            True,

        "type":
            predicted_type,

        "class_index":
            predicted_index,

        "confidence":
            confidence,

        "confidence_percent":
            round(
                confidence * 100,
                2
            ),

        "top_predictions":
            top_predictions,

        "error":
            None
    }


# ============================================================
# DIRECT TEST
# ============================================================

if __name__ == "__main__":

    print(
        "\n"
        + "=" * 70
    )

    print(
        "PROMPTSHIELD TEXT CLASSIFIER V2 TEST"
    )

    print(
        "=" * 70
    )


    samples = [

        "Hello team, please review the project update.",

        "Password: DemoPassword123!",

        "API key: sk-test-PROMPTSHIELD-123456789",

        "Employee email: employee@example.com",

        "Credit card number: 4111 1111 1111 1111",

        "Bank account number: 123456789012"

    ]


    for sample in samples:

        print(
            "\n"
            + "-" * 70
        )

        print(
            "INPUT:"
        )

        print(
            sample
        )


        try:

            result = classify_text(
                sample
            )


            print(
                "\nPREDICTION:"
            )

            print(
                "Type:",
                result["type"]
            )

            print(
                "Confidence:",
                f"{result['confidence_percent']}%"
            )


            print(
                "\nTOP PREDICTIONS:"
            )

            for prediction in (
                result[
                    "top_predictions"
                ]
            ):

                print(
                    f"{prediction['type']}: "
                    f"{prediction['confidence_percent']}%"
                )


        except Exception as error:

            print(
                "\nTEXT CLASSIFIER ERROR:"
            )

            print(
                str(error)
            )


    print(
        "\n"
        + "=" * 70
    )

    print(
        "TEXT CLASSIFIER TEST COMPLETE"
    )

    print(
        "=" * 70
    )