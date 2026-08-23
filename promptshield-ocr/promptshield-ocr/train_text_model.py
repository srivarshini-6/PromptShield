# ==========================================================
# PROMPTSHIELD TEXT CLASSIFIER - HYBRID DATASET TRAINING
# ==========================================================

from pathlib import Path
import json
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score
)

import tensorflow as tf
from tensorflow.keras.preprocessing.text import Tokenizer
from tensorflow.keras.preprocessing.sequence import pad_sequences
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import (
    Embedding,
    Conv1D,
    GlobalMaxPooling1D,
    Dense,
    Dropout
)
from tensorflow.keras.callbacks import (
    EarlyStopping,
    ReduceLROnPlateau,
    ModelCheckpoint
)


# ==========================================================
# 1. PROJECT PATHS
# ==========================================================

BASE_DIR = Path(__file__).resolve().parent

DATA_DIR = BASE_DIR / "data"
PROCESSED_DIR = DATA_DIR / "processed"

MODEL_DIR = BASE_DIR / "models"
REPORT_DIR = BASE_DIR / "reports"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
REPORT_DIR.mkdir(parents=True, exist_ok=True)

DATASET_PATH = PROCESSED_DIR / "hybrid_text_dataset.csv"

MODEL_PATH = MODEL_DIR / "promptshield_text_classifier.keras"
LABEL_PATH = MODEL_DIR / "text_label_classes.json"

CONFUSION_MATRIX_PATH = REPORT_DIR / "confusion_matrix.png"
METRICS_PATH = REPORT_DIR / "text_metrics.txt"


# ==========================================================
# 2. CONFIGURATION
# ==========================================================

VOCAB_SIZE = 30000
MAX_LENGTH = 120
EMBEDDING_DIM = 128

TEST_SIZE = 0.20
RANDOM_STATE = 42

BATCH_SIZE = 64
EPOCHS = 30

LEARNING_RATE = 0.0005


# ==========================================================
# 3. START MESSAGE
# ==========================================================

print("=" * 70)
print("PROMPTSHIELD HYBRID TEXT MODEL TRAINING")
print("=" * 70)

print("\nDataset path:")
print(DATASET_PATH)


# ==========================================================
# 4. VERIFY DATASET EXISTS
# ==========================================================

if not DATASET_PATH.exists():
    raise FileNotFoundError(
        f"\nERROR: Hybrid dataset was not found.\n"
        f"Expected path:\n{DATASET_PATH}"
    )

print("\nHybrid dataset found successfully.")


# ==========================================================
# 5. LOAD DATASET
# ==========================================================

print("\nLoading hybrid dataset...")

df = pd.read_csv(DATASET_PATH)

print("Dataset loaded successfully.")

print("\nDataset shape:")
print(df.shape)

print("\nDataset columns:")
print(df.columns.tolist())


# ==========================================================
# 6. VALIDATE DATASET
# ==========================================================

required_columns = ["text", "label"]

missing_columns = [
    column
    for column in required_columns
    if column not in df.columns
]

if missing_columns:
    raise ValueError(
        f"Dataset is missing required columns: {missing_columns}"
    )


# ==========================================================
# 7. CLEAN DATA
# ==========================================================

print("\nCleaning dataset...")

df = df.dropna(subset=["text", "label"]).copy()

df["text"] = df["text"].astype(str).str.strip()
df["label"] = df["label"].astype(str).str.strip()

df = df[
    (df["text"].str.len() > 0) &
    (df["label"].str.len() > 0)
].copy()

df = df.drop_duplicates().reset_index(drop=True)

print("Dataset after cleaning:")
print(df.shape)


# ==========================================================
# 8. DISPLAY CLASS DISTRIBUTION
# ==========================================================

print("\nClass distribution:")

class_counts = df["label"].value_counts()

print(class_counts)

print("\nTotal number of classes:")
print(df["label"].nunique())


# ==========================================================
# 9. EXTRACT TEXT AND LABELS
# ==========================================================

texts = df["text"].astype(str).tolist()
labels = df["label"].astype(str).tolist()

print("\nNumber of text samples:")
print(len(texts))

print("Number of labels:")
print(len(labels))


# ==========================================================
# 10. ENCODE LABELS
# ==========================================================

print("\nEncoding labels...")

label_encoder = LabelEncoder()

encoded_labels = label_encoder.fit_transform(labels)

# CRITICAL FIX:
# Explicitly convert to integer NumPy array.
encoded_labels = np.asarray(
    encoded_labels,
    dtype=np.int32
)

class_names = label_encoder.classes_.tolist()

print("\nLabel mapping:")

for index, class_name in enumerate(class_names):
    print(f"{index}: {class_name}")

print("\nTotal number of classes:")
print(len(class_names))


# ==========================================================
# 11. SAVE CLASS NAMES
# ==========================================================

with open(LABEL_PATH, "w", encoding="utf-8") as file:
    json.dump(
        class_names,
        file,
        indent=4
    )

print("\nClass names saved to:")
print(LABEL_PATH)


# ==========================================================
# 12. SPLIT THE DATA
# ==========================================================

print("\nSplitting dataset...")

X_train_text, X_test_text, y_train, y_test = train_test_split(
    texts,
    encoded_labels,
    test_size=TEST_SIZE,
    random_state=RANDOM_STATE,
    stratify=encoded_labels
)

print("\nTraining samples:")
print(len(X_train_text))

print("Testing samples:")
print(len(X_test_text))


# ==========================================================
# 13. CREATE TOKENIZER
# ==========================================================

print("\nCreating tokenizer...")

tokenizer = Tokenizer(
    num_words=VOCAB_SIZE,
    oov_token="<OOV>"
)

tokenizer.fit_on_texts(X_train_text)


# ==========================================================
# 14. CONVERT TEXT TO SEQUENCES
# ==========================================================

print("\nConverting text to sequences...")

X_train_seq = tokenizer.texts_to_sequences(X_train_text)

X_test_seq = tokenizer.texts_to_sequences(X_test_text)


# ==========================================================
# 15. PAD SEQUENCES
# ==========================================================

print("\nPadding sequences...")

X_train = pad_sequences(
    X_train_seq,
    maxlen=MAX_LENGTH,
    padding="post",
    truncating="post"
)

X_test = pad_sequences(
    X_test_seq,
    maxlen=MAX_LENGTH,
    padding="post",
    truncating="post"
)


# ==========================================================
# 16. CRITICAL DTYPE CONVERSION
# ==========================================================

# This explicitly prevents:
# TypeError: Invalid dtype: object

X_train = np.asarray(
    X_train,
    dtype=np.int32
)

X_test = np.asarray(
    X_test,
    dtype=np.int32
)

y_train = np.asarray(
    y_train,
    dtype=np.int32
)

y_test = np.asarray(
    y_test,
    dtype=np.int32
)


# ==========================================================
# 17. VERIFY MODEL INPUT DATA
# ==========================================================

print("\n" + "=" * 70)
print("DATA TYPE VERIFICATION")
print("=" * 70)

print("\nX_train:")
print("Shape:", X_train.shape)
print("Dtype:", X_train.dtype)

print("\nX_test:")
print("Shape:", X_test.shape)
print("Dtype:", X_test.dtype)

print("\ny_train:")
print("Shape:", y_train.shape)
print("Dtype:", y_train.dtype)

print("\ny_test:")
print("Shape:", y_test.shape)
print("Dtype:", y_test.dtype)


# ==========================================================
# 18. SAFETY CHECK
# ==========================================================

if X_train.dtype == object:
    raise TypeError(
        "X_train is still dtype object. Training stopped."
    )

if X_test.dtype == object:
    raise TypeError(
        "X_test is still dtype object. Training stopped."
    )

if y_train.dtype == object:
    raise TypeError(
        "y_train is still dtype object. Training stopped."
    )

if y_test.dtype == object:
    raise TypeError(
        "y_test is still dtype object. Training stopped."
    )

print("\nAll model input data types are valid.")
print("Ready for training.")


# ==========================================================
# 19. BUILD CNN MODEL
# ==========================================================

print("\nBuilding CNN model...")

model = Sequential([
    Embedding(
        input_dim=VOCAB_SIZE,
        output_dim=EMBEDDING_DIM,
        input_length=MAX_LENGTH
    ),

    Conv1D(
        filters=128,
        kernel_size=5,
        activation="relu"
    ),

    GlobalMaxPooling1D(),

    Dense(
        128,
        activation="relu"
    ),

    Dropout(0.4),

    Dense(
        64,
        activation="relu"
    ),

    Dropout(0.3),

    Dense(
        len(class_names),
        activation="softmax"
    )
])


# ==========================================================
# 20. COMPILE MODEL
# ==========================================================

model.compile(
    optimizer=tf.keras.optimizers.Adam(
        learning_rate=LEARNING_RATE
    ),

    loss="sparse_categorical_crossentropy",

    metrics=[
        "accuracy"
    ]
)


# ==========================================================
# 21. BUILD MODEL BEFORE SUMMARY
# ==========================================================

model.build(
    input_shape=(None, MAX_LENGTH)
)

print("\nModel architecture:")

model.summary()


# ==========================================================
# 22. CALLBACKS
# ==========================================================

callbacks = [

    EarlyStopping(
        monitor="val_loss",
        patience=5,
        restore_best_weights=True
    ),

    ReduceLROnPlateau(
        monitor="val_loss",
        factor=0.5,
        patience=2,
        min_lr=0.000001,
        verbose=1
    ),

    ModelCheckpoint(
        filepath=MODEL_PATH,
        monitor="val_accuracy",
        save_best_only=True,
        verbose=1
    )
]


# ==========================================================
# 23. TRAIN MODEL
# ==========================================================

print("\n" + "=" * 70)
print("STARTING MODEL TRAINING")
print("=" * 70)

history = model.fit(
    X_train,
    y_train,
    validation_data=(
        X_test,
        y_test
    ),
    epochs=EPOCHS,
    batch_size=BATCH_SIZE,
    callbacks=callbacks,
    verbose=1
)


# ==========================================================
# 24. SAVE FINAL MODEL
# ==========================================================

model.save(MODEL_PATH)

print("\nModel saved successfully to:")
print(MODEL_PATH)


# ==========================================================
# 25. EVALUATE MODEL
# ==========================================================

print("\n" + "=" * 70)
print("MODEL EVALUATION")
print("=" * 70)

test_loss, test_accuracy = model.evaluate(
    X_test,
    y_test,
    verbose=0
)

print(f"\nTest Loss: {test_loss:.4f}")
print(f"Test Accuracy: {test_accuracy * 100:.2f}%")


# ==========================================================
# 26. GENERATE PREDICTIONS
# ==========================================================

print("\nGenerating predictions...")

prediction_probabilities = model.predict(
    X_test,
    verbose=0
)

predictions = np.argmax(
    prediction_probabilities,
    axis=1
)


# ==========================================================
# 27. CALCULATE ACCURACY
# ==========================================================

accuracy = accuracy_score(
    y_test,
    predictions
)

print(f"\nSklearn Accuracy: {accuracy * 100:.2f}%")


# ==========================================================
# 28. CLASSIFICATION REPORT
# ==========================================================

report = classification_report(
    y_test,
    predictions,
    target_names=class_names,
    zero_division=0
)

print("\nClassification Report:")
print(report)


# ==========================================================
# 29. SAVE METRICS
# ==========================================================

with open(
    METRICS_PATH,
    "w",
    encoding="utf-8"
) as file:

    file.write(
        "PROMPTSHIELD TEXT CLASSIFIER METRICS\n"
    )

    file.write(
        "=" * 60 + "\n\n"
    )

    file.write(
        f"Test Loss: {test_loss:.6f}\n"
    )

    file.write(
        f"Test Accuracy: {test_accuracy:.6f}\n"
    )

    file.write(
        f"Test Accuracy Percentage: "
        f"{test_accuracy * 100:.2f}%\n\n"
    )

    file.write(
        "Classification Report:\n\n"
    )

    file.write(report)


print("\nMetrics saved to:")
print(METRICS_PATH)


# ==========================================================
# 30. CONFUSION MATRIX
# ==========================================================

print("\nGenerating confusion matrix...")

cm = confusion_matrix(
    y_test,
    predictions
)

plt.figure(
    figsize=(12, 10)
)

plt.imshow(cm)

plt.title(
    "PromptShield Text Classifier Confusion Matrix"
)

plt.colorbar()

plt.xticks(
    range(len(class_names)),
    class_names,
    rotation=45,
    ha="right"
)

plt.yticks(
    range(len(class_names)),
    class_names
)

plt.xlabel(
    "Predicted Label"
)

plt.ylabel(
    "True Label"
)

plt.tight_layout()

plt.savefig(
    CONFUSION_MATRIX_PATH,
    dpi=200
)

plt.close()


print("Confusion matrix saved to:")
print(CONFUSION_MATRIX_PATH)


# ==========================================================
# 31. TRAINING COMPLETE
# ==========================================================

print("\n" + "=" * 70)
print("PROMPTSHIELD TEXT MODEL TRAINING COMPLETE")
print("=" * 70)

print(f"\nFinal Test Accuracy: {test_accuracy * 100:.2f}%")

print("\nModel:")
print(MODEL_PATH)

print("\nLabels:")
print(LABEL_PATH)

print("\nMetrics:")
print(METRICS_PATH)

print("\nConfusion Matrix:")
print(CONFUSION_MATRIX_PATH)

print("\nThe text model is ready for fusion.")
print("=" * 70)