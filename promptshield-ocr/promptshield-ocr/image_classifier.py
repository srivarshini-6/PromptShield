from pathlib import Path
import json

import numpy as np
import tensorflow as tf
import cv2


# ============================================================
# PATH CONFIGURATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent


MODEL_PATH = (
    BASE_DIR
    / "models"
    / "promptshield_document_cnn.keras"
)


CLASS_NAMES_PATH = (
    BASE_DIR
    / "models"
    / "class_names.json"
)


# ============================================================
# LOAD MODEL
# ============================================================

model = None

class_names = None


def load_cnn_model():

    global model
    global class_names


    try:

        # Load trained CNN

        if not MODEL_PATH.exists():

            raise FileNotFoundError(
                f"CNN model not found:\n{MODEL_PATH}"
            )


        model = tf.keras.models.load_model(
            MODEL_PATH
        )


        # Load class names

        if not CLASS_NAMES_PATH.exists():

            raise FileNotFoundError(
                f"Class names file not found:\n"
                f"{CLASS_NAMES_PATH}"
            )


        with open(
            CLASS_NAMES_PATH,
            "r",
            encoding="utf-8"
        ) as file:

            class_names = json.load(file)


        print(
            "CNN model loaded successfully."
        )


    except Exception as error:

        print(
            f"CNN loading failed: {error}"
        )


# ============================================================
# IMAGE CLASSIFICATION
# ============================================================

def classify_image(image_path):

    try:

        if model is None:

            return {

                "success": False,

                "predicted_class": None,

                "confidence": 0,

                "error": (
                    "CNN model has not been loaded"
                )
            }


        image = cv2.imread(
            str(image_path)
        )


        if image is None:

            return {

                "success": False,

                "predicted_class": None,

                "confidence": 0,

                "error": "Unable to read image"
            }


        # Resize to CNN input size
        #
        # IMPORTANT:
        # Change 128, 128 if your Colab model
        # was trained using another image size.

        image = cv2.resize(
            image,
            (128, 128)
        )


        # Convert BGR → RGB

        image = cv2.cvtColor(
            image,
            cv2.COLOR_BGR2RGB
        )


        # Normalize

        image = (
            image.astype("float32")
            / 255.0
        )


        # Add batch dimension

        image = np.expand_dims(
            image,
            axis=0
        )


        # Predict

        prediction = model.predict(
            image,
            verbose=0
        )


        predicted_index = int(
            np.argmax(prediction[0])
        )


        confidence = float(
            np.max(prediction[0]) * 100
        )


        predicted_class = (
            class_names[predicted_index]
        )


        return {

            "success": True,

            "predicted_class":
                predicted_class,

            "confidence":
                round(confidence, 2),

            "error": None
        }


    except Exception as error:

        return {

            "success": False,

            "predicted_class": None,

            "confidence": 0,

            "error": str(error)
        }