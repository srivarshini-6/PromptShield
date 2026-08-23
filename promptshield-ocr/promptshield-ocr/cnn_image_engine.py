# ============================================================
# PROMPTSHIELD 2D CNN IMAGE ENGINE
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
    print(f"WARNING: TensorFlow could not be imported. CNN image classification will be disabled. Error: {e}", file=sys.stderr)
    tf = None
    TENSORFLOW_AVAILABLE = False



# ============================================================
# PROJECT PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

CNN_DIR = (
    BASE_DIR
    / "models"
    / "cnn"
)


# ============================================================
# MODEL CONFIGURATION
# ============================================================

MODEL_CONFIG = {

    "CNN_V1": {

        "model_path":
            CNN_DIR
            / "document_cnn_v1.keras",

        "classes_path":
            CNN_DIR
            / "class_names_v1.json"
    },

    "CNN_V2": {

        "model_path":
            CNN_DIR
            / "document_cnn_v2.keras",

        "classes_path":
            CNN_DIR
            / "class_names_v2.json"
    }
}


_models = {}

_classes = {}


# ============================================================
# LOAD CNN MODEL
# ============================================================

def _load_model(
    engine_name
):

    if not TENSORFLOW_AVAILABLE:

        return None, None


    if engine_name in _models:

        return (
            _models[
                engine_name
            ],
            _classes[
                engine_name
            ]
        )


    config = MODEL_CONFIG[
        engine_name
    ]


    model_path = (
        config[
            "model_path"
        ]
    )


    classes_path = (
        config[
            "classes_path"
        ]
    )


    # --------------------------------------------------------
    # Model not available yet
    # --------------------------------------------------------

    if not model_path.exists():

        return None, None


    if not classes_path.exists():

        return None, None


    # --------------------------------------------------------
    # Load model
    # --------------------------------------------------------

    model = (
        tf.keras.models.load_model(
            model_path
        )
    )


    # --------------------------------------------------------
    # Load classes
    # --------------------------------------------------------

    with open(
        classes_path,
        "r",
        encoding="utf-8"
    ) as file:

        classes = json.load(
            file
        )


    _models[
        engine_name
    ] = model


    _classes[
        engine_name
    ] = classes


    return (
        model,
        classes
    )


# ============================================================
# PREPARE IMAGE
# ============================================================

def _prepare_image(
    image_path,
    target_height,
    target_width
):

    image = (
        tf.keras.utils.load_img(
            image_path,
            target_size=(
                target_height,
                target_width
            )
        )
    )


    array = (
        tf.keras.utils.img_to_array(
            image
        )
    )


    array = (
        array.astype(
            np.float32
        )
        / 255.0
    )


    return np.expand_dims(
        array,
        axis=0
    )


# ============================================================
# CLASSIFY WITH ONE MODEL
# ============================================================

def _classify_with_model(
    engine_name,
    image_path
):

    model, classes = (
        _load_model(
            engine_name
        )
    )


    # --------------------------------------------------------
    # Model unavailable
    # --------------------------------------------------------

    if model is None:

        return {

            "engine":
                engine_name,

            "available":
                False,

            "prediction":
                None,

            "confidence":
                0.0,

            "confidence_percent":
                0.0,

            "error":
                "CNN model has not been added yet."
        }


    # --------------------------------------------------------
    # Model input shape
    # --------------------------------------------------------

    input_shape = (
        model.input_shape
    )


    height = (
        input_shape[1]
        if input_shape[1]
        else 128
    )


    width = (
        input_shape[2]
        if input_shape[2]
        else 128
    )


    # --------------------------------------------------------
    # Prepare image
    # --------------------------------------------------------

    image = (
        _prepare_image(
            image_path,
            height,
            width
        )
    )


    # --------------------------------------------------------
    # Predict
    # --------------------------------------------------------

    probabilities = (
        model.predict(
            image,
            verbose=0
        )[0]
    )


    predicted_index = int(
        np.argmax(
            probabilities
        )
    )


    confidence = float(
        probabilities[
            predicted_index
        ]
    )


    predicted_class = (
        classes[
            predicted_index
        ]
    )


    # --------------------------------------------------------
    # Top predictions
    # --------------------------------------------------------

    sorted_indices = (
        np.argsort(
            probabilities
        )[::-1]
    )


    top_predictions = []


    for index in sorted_indices[:5]:

        top_predictions.append(
            {
                "type":
                    classes[
                        int(index)
                    ],

                "confidence":
                    float(
                        probabilities[
                            index
                        ]
                    ),

                "confidence_percent":
                    round(
                        float(
                            probabilities[
                                index
                            ]
                        ) * 100,
                        2
                    )
            }
        )


    return {

        "engine":
            engine_name,

        "available":
            True,

        "prediction":
            predicted_class,

        "confidence":
            confidence,

        "confidence_percent":
            round(
                confidence * 100,
                2
            ),

        "class_index":
            predicted_index,

        "top_predictions":
            top_predictions,

        "error":
            None
    }


# ============================================================
# RUN BOTH CNN MODELS
# ============================================================

def classify_image(
    image_path
):

    results = []


    for engine_name in (
        MODEL_CONFIG.keys()
    ):

        results.append(
            _classify_with_model(
                engine_name,
                image_path
            )
        )


    available_results = [

        result

        for result in results

        if result[
            "available"
        ]

    ]


    # --------------------------------------------------------
    # No CNN available
    # --------------------------------------------------------

    if not available_results:

        return {

            "available":
                False,

            "models":
                results,

            "final_prediction":
                None,

            "final_confidence":
                0.0,

            "final_confidence_percent":
                0.0,

            "agreement":
                False
        }


    # --------------------------------------------------------
    # Only one CNN available
    # --------------------------------------------------------

    if len(
        available_results
    ) == 1:

        result = (
            available_results[
                0
            ]
        )


        return {

            "available":
                True,

            "models":
                results,

            "final_prediction":
                result[
                    "prediction"
                ],

            "final_confidence":
                result[
                    "confidence"
                ],

            "final_confidence_percent":
                result[
                    "confidence_percent"
                ],

            "agreement":
                True
        }


    # --------------------------------------------------------
    # Both CNN models available
    # --------------------------------------------------------

    first = (
        available_results[
            0
        ]
    )


    second = (
        available_results[
            1
        ]
    )


    same_prediction = (

        first[
            "prediction"
        ]

        ==

        second[
            "prediction"
        ]
    )


    # --------------------------------------------------------
    # Same prediction
    # --------------------------------------------------------

    if same_prediction:

        final_prediction = (
            first[
                "prediction"
            ]
        )


        final_confidence = (

            first[
                "confidence"
            ]

            +

            second[
                "confidence"
            ]

        ) / 2.0


    # --------------------------------------------------------
    # Different prediction
    # --------------------------------------------------------

    else:

        if (

            first[
                "confidence"
            ]

            >=

            second[
                "confidence"
            ]

        ):

            final_prediction = (
                first[
                    "prediction"
                ]
            )

            final_confidence = (
                first[
                    "confidence"
                ]
            )

        else:

            final_prediction = (
                second[
                    "prediction"
                ]
            )

            final_confidence = (
                second[
                    "confidence"
                ]
            )


    return {

        "available":
            True,

        "models":
            results,

        "final_prediction":
            final_prediction,

        "final_confidence":
            final_confidence,

        "final_confidence_percent":
            round(
                final_confidence * 100,
                2
            ),

        "agreement":
            same_prediction
    }


# ============================================================
# DIRECT TEST
# ============================================================

if __name__ == "__main__":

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
        "PROMPTSHIELD 2D CNN ENGINE TEST"
    )

    print(
        "=" * 70
    )


    print(
        "\nImage:"
    )

    print(
        sample_image
    )


    if not sample_image.exists():

        print(
            "\nImage not found."
        )

    else:

        result = (
            classify_image(
                str(sample_image)
            )
        )


        print(
            "\n"
            + "=" * 70
        )

        print(
            "CNN RESULT"
        )

        print(
            "=" * 70
        )


        print(
            "\nCNN available:"
        )

        print(
            result[
                "available"
            ]
        )


        print(
            "\nFinal prediction:"
        )

        print(
            result[
                "final_prediction"
            ]
        )


        print(
            "\nFinal confidence:"
        )

        print(
            result[
                "final_confidence_percent"
            ],
            "%"
        )


        print(
            "\nModel details:"
        )


        for model_result in (
            result[
                "models"
            ]
        ):

            print(
                "\nEngine:",
                model_result[
                    "engine"
                ]
            )

            print(
                "Available:",
                model_result[
                    "available"
                ]
            )

            print(
                "Prediction:",
                model_result[
                    "prediction"
                ]
            )

            print(
                "Confidence:",
                model_result[
                    "confidence_percent"
                ],
                "%"
            )


        print(
            "\nAgreement:"
        )

        print(
            result[
                "agreement"
            ]
        )