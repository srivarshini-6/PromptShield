# ============================================================
# PROMPTSHIELD TEXT CLASSIFIER V2.1
# COMPLETE TRAINING + VALIDATION + TESTING PIPELINE
# ============================================================
#
# V2.1 PURPOSE
# ------------
# Improved version of PromptShield Text CNN V2.
#
# This version:
#
#   1. Loads the existing hybrid text dataset.
#   2. Cleans the dataset.
#   3. Removes exact duplicate samples.
#   4. Performs leakage-aware splitting.
#   5. Uses TensorFlow tf.string inputs.
#   6. Uses a larger vocabulary.
#   7. Uses longer text sequences.
#   8. Uses a larger embedding dimension.
#   9. Uses a stronger Conv1D architecture.
#  10. Uses class weighting.
#  11. Uses early stopping.
#  12. Uses learning-rate reduction.
#  13. Saves the best model.
#  14. Evaluates using a completely separate test split.
#  15. Generates classification metrics.
#  16. Generates a confusion matrix.
#  17. Generates accuracy/loss graphs.
#  18. Performs final model reload verification.
#
# IMPORTANT
# ---------
# This file is standalone.
#
# Replace the ENTIRE contents of your old
# train_text_model_v2_1.py with this program.
#
# ============================================================


# ============================================================
# SECTION 1
# IMPORTS
# ============================================================

from pathlib import Path

import json
import random
import re

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

import tensorflow as tf

from sklearn.model_selection import GroupShuffleSplit
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score,
)
from sklearn.utils.class_weight import compute_class_weight


# ============================================================
# SECTION 2
# GLOBAL RANDOM SEED
# ============================================================

SEED = 42

random.seed(SEED)

np.random.seed(SEED)

tf.random.set_seed(SEED)


# ============================================================
# SECTION 3
# V2.1 TRAINING CONFIGURATION
# ============================================================

MAX_TOKENS = 30000

MAX_SEQUENCE_LENGTH = 160

EMBEDDING_DIM = 192

BATCH_SIZE = 64

EPOCHS = 25

INITIAL_LEARNING_RATE = 0.0002

VALIDATION_TEST_RATIO = 0.30

FINAL_TEST_RATIO = 0.50


# ============================================================
# SECTION 4
# PROJECT PATH
# ============================================================

BASE_DIR = (
    Path(__file__).resolve().parent
)


# ============================================================
# SECTION 5
# DATASET PATH
# ============================================================

DATA_DIR = (
    BASE_DIR
    / "data"
)


PROCESSED_DIR = (
    DATA_DIR
    / "processed"
)


DATA_PATH = (
    PROCESSED_DIR
    / "hybrid_text_dataset.csv"
)


# ============================================================
# SECTION 6
# OUTPUT DIRECTORIES
# ============================================================

MODEL_DIR = (
    BASE_DIR
    / "models"
)


REPORT_DIR = (
    BASE_DIR
    / "reports"
)


MODEL_DIR.mkdir(
    parents=True,
    exist_ok=True
)


REPORT_DIR.mkdir(
    parents=True,
    exist_ok=True
)


# ============================================================
# SECTION 7
# OUTPUT FILES
# ============================================================

MODEL_PATH = (
    MODEL_DIR
    / "promptshield_text_classifier_v2_1.keras"
)


LABEL_PATH = (
    MODEL_DIR
    / "text_label_classes_v2_1.json"
)


METRICS_PATH = (
    REPORT_DIR
    / "text_metrics_v2_1.txt"
)


CONFUSION_MATRIX_PATH = (
    REPORT_DIR
    / "confusion_matrix_v2_1.png"
)


ACCURACY_GRAPH_PATH = (
    REPORT_DIR
    / "text_accuracy_v2_1.png"
)


LOSS_GRAPH_PATH = (
    REPORT_DIR
    / "text_loss_v2_1.png"
)


HISTORY_PATH = (
    REPORT_DIR
    / "text_training_history_v2_1.csv"
)


DATASET_SUMMARY_PATH = (
    REPORT_DIR
    / "text_dataset_summary_v2_1.txt"
)


# ============================================================
# SECTION 8
# HEADER
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "PROMPTSHIELD TEXT CLASSIFIER V2.1"
)

print(
    "=" * 78
)


print(
    "\nTensorFlow version:"
)

print(
    tf.__version__
)


print(
    "\nProject directory:"
)

print(
    BASE_DIR
)


# ============================================================
# SECTION 9
# DATASET EXISTENCE CHECK
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "DATASET VERIFICATION"
)

print(
    "=" * 78
)


print(
    "\nDataset path:"
)

print(
    DATA_PATH
)


print(
    "\nDataset exists:"
)

print(
    DATA_PATH.exists()
)


if not DATA_PATH.exists():

    raise FileNotFoundError(
        "\nThe hybrid dataset was not found.\n\n"
        f"Expected location:\n{DATA_PATH}\n\n"
        "Make sure prepare_hybrid_dataset.py has "
        "already produced hybrid_text_dataset.csv."
    )


dataset_size = (
    DATA_PATH.stat().st_size
)


print(
    "\nDataset size:"
)

print(
    f"{dataset_size:,} bytes"
)


if dataset_size == 0:

    raise RuntimeError(
        "The hybrid dataset exists but contains 0 bytes."
    )


# ============================================================
# SECTION 10
# LOAD DATASET
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "LOADING HYBRID DATASET"
)

print(
    "=" * 78
)


df = pd.read_csv(
    DATA_PATH
)


print(
    "\nDataset loaded successfully."
)


print(
    "\nDataset shape:"
)

print(
    df.shape
)


print(
    "\nColumns:"
)

print(
    df.columns.tolist()
)


# ============================================================
# SECTION 11
# REQUIRED COLUMN CHECK
# ============================================================

required_columns = {
    "text",
    "label",
}


missing_columns = (
    required_columns
    - set(df.columns)
)


if missing_columns:

    raise ValueError(
        "\nMissing required dataset columns:\n"
        f"{sorted(missing_columns)}\n\n"
        f"Available columns:\n{df.columns.tolist()}"
    )


print(
    "\nRequired columns confirmed."
)


# ============================================================
# SECTION 12
# DATA CLEANING
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "DATA CLEANING"
)

print(
    "=" * 78
)


rows_before_cleaning = (
    len(df)
)


df = (
    df
    .dropna(
        subset=[
            "text",
            "label"
        ]
    )
    .copy()
)


df["text"] = (
    df["text"]
    .astype(str)
    .str.strip()
)


df["label"] = (
    df["label"]
    .astype(str)
    .str.strip()
)


df = df[
    df["text"].str.len() > 0
].copy()


df = df[
    df["label"].str.len() > 0
].copy()


rows_after_cleaning = (
    len(df)
)


print(
    "\nRows before cleaning:"
)

print(
    rows_before_cleaning
)


print(
    "\nRows after cleaning:"
)

print(
    rows_after_cleaning
)


# ============================================================
# SECTION 13
# EXACT DUPLICATE REMOVAL
# ============================================================

rows_before_duplicate_removal = (
    len(df)
)


df = (
    df
    .drop_duplicates(
        subset=[
            "text",
            "label"
        ]
    )
    .reset_index(
        drop=True
    )
)


rows_after_duplicate_removal = (
    len(df)
)


duplicates_removed = (
    rows_before_duplicate_removal
    -
    rows_after_duplicate_removal
)


print(
    "\nExact duplicate rows removed:"
)

print(
    duplicates_removed
)


# ============================================================
# SECTION 14
# CLASS DISTRIBUTION
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "CLASS DISTRIBUTION"
)

print(
    "=" * 78
)


class_distribution = (
    df["label"]
    .value_counts()
)


print(
    class_distribution
)


# ============================================================
# SECTION 15
# LABEL ENCODER
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "LABEL ENCODING"
)

print(
    "=" * 78
)


label_encoder = (
    LabelEncoder()
)


encoded_labels = (
    label_encoder
    .fit_transform(
        df["label"].values
    )
)


encoded_labels = np.asarray(
    encoded_labels,
    dtype=np.int32
)


class_names = (
    label_encoder
    .classes_
    .tolist()
)


num_classes = (
    len(class_names)
)


print(
    "\nNumber of classes:"
)

print(
    num_classes
)


print(
    "\nClass mapping:"
)


for index, class_name in enumerate(
    class_names
):

    print(
        f"{index}: {class_name}"
    )


# ============================================================
# SECTION 16
# SAVE CLASS LABELS
# ============================================================

with open(
    LABEL_PATH,
    "w",
    encoding="utf-8"
) as file:

    json.dump(
        class_names,
        file,
        indent=4
    )


print(
    "\nClass label file saved:"
)

print(
    LABEL_PATH
)


# ============================================================
# SECTION 17
# EXTRACT TEXT + LABELS
# ============================================================

texts = (
    df["text"]
    .astype(str)
    .tolist()
)


labels = (
    encoded_labels
)


# ============================================================
# SECTION 18
# NORMALIZATION FOR LEAKAGE GROUPING
# ============================================================

def normalize_for_grouping(
    text
):

    text = (
        str(text)
        .lower()
    )


    # --------------------------------------------------------
    # Normalize e-mail addresses
    # --------------------------------------------------------

    text = re.sub(
        r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b",
        "<EMAIL>",
        text
    )


    # --------------------------------------------------------
    # Normalize URLs
    # --------------------------------------------------------

    text = re.sub(
        r"https?://\S+|www\.\S+",
        "<URL>",
        text
    )


    # --------------------------------------------------------
    # Normalize long numbers
    # --------------------------------------------------------

    text = re.sub(
        r"\b\d{3,}\b",
        "<NUMBER>",
        text
    )


    # --------------------------------------------------------
    # Normalize long secret-like values
    # --------------------------------------------------------

    text = re.sub(
        r"\b[A-Za-z0-9_-]{20,}\b",
        "<LONG_VALUE>",
        text
    )


    # --------------------------------------------------------
    # Normalize whitespace
    # --------------------------------------------------------

    text = re.sub(
        r"\s+",
        " ",
        text
    )


    return (
        text.strip()
    )


# ============================================================
# SECTION 19
# CREATE GROUPS
# ============================================================

print(
    "\nCreating normalized grouping identifiers..."
)


groups = np.asarray(
    [
        normalize_for_grouping(
            text
        )
        for text in texts
    ],
    dtype=str
)


print(
    "\nUnique groups:"
)

print(
    len(
        set(groups)
    )
)


# ============================================================
# SECTION 20
# FIRST LEAKAGE-AWARE SPLIT
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "FIRST DATA SPLIT"
)

print(
    "=" * 78
)


gss_first = (
    GroupShuffleSplit(
        n_splits=1,
        test_size=VALIDATION_TEST_RATIO,
        random_state=SEED
    )
)


train_indices, temp_indices = (
    next(
        gss_first.split(
            texts,
            encoded_labels,
            groups=groups
        )
    )
)


# ============================================================
# SECTION 21
# FIRST SPLIT DATA
# ============================================================

X_train_list = [
    texts[index]
    for index in train_indices
]


y_train = (
    encoded_labels[
        train_indices
    ]
)


X_temp_list = [
    texts[index]
    for index in temp_indices
]


y_temp = (
    encoded_labels[
        temp_indices
    ]
)


groups_temp = (
    groups[
        temp_indices
    ]
)


# ============================================================
# SECTION 22
# SECOND LEAKAGE-AWARE SPLIT
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "SECOND DATA SPLIT"
)

print(
    "=" * 78
)


gss_second = (
    GroupShuffleSplit(
        n_splits=1,
        test_size=FINAL_TEST_RATIO,
        random_state=SEED
    )
)


validation_indices, test_indices = (
    next(
        gss_second.split(
            X_temp_list,
            y_temp,
            groups=groups_temp
        )
    )
)


# ============================================================
# SECTION 23
# FINAL TRAIN / VALIDATION / TEST
# ============================================================

X_val_list = [
    X_temp_list[index]
    for index in validation_indices
]


y_val = (
    y_temp[
        validation_indices
    ]
)


X_test_list = [
    X_temp_list[index]
    for index in test_indices
]


y_test = (
    y_temp[
        test_indices
    ]
)


# ============================================================
# SECTION 24
# FORCE INTEGER LABEL DATA TYPE
# ============================================================

y_train = np.asarray(
    y_train,
    dtype=np.int32
)


y_val = np.asarray(
    y_val,
    dtype=np.int32
)


y_test = np.asarray(
    y_test,
    dtype=np.int32
)


# ============================================================
# SECTION 25
# DISPLAY SPLITS
# ============================================================

print(
    "\nTraining samples:"
)

print(
    len(X_train_list)
)


print(
    "\nValidation samples:"
)

print(
    len(X_val_list)
)


print(
    "\nTest samples:"
)

print(
    len(X_test_list)
)


# ============================================================
# SECTION 26
# EMPTY SPLIT CHECK
# ============================================================

if len(X_train_list) == 0:

    raise RuntimeError(
        "Training split is empty."
    )


if len(X_val_list) == 0:

    raise RuntimeError(
        "Validation split is empty."
    )


if len(X_test_list) == 0:

    raise RuntimeError(
        "Test split is empty."
    )


# ============================================================
# SECTION 27
# EXACT LEAKAGE CHECK
# ============================================================

exact_train_set = set(
    X_train_list
)


exact_test_set = set(
    X_test_list
)


exact_overlap = (
    exact_train_set
    .intersection(
        exact_test_set
    )
)


print(
    "\nExact train/test overlap:"
)

print(
    len(exact_overlap)
)


if len(exact_overlap) > 0:

    raise RuntimeError(
        "Exact text leakage detected "
        "between train and test data."
    )


# ============================================================
# SECTION 28
# NORMALIZED LEAKAGE CHECK
# ============================================================

train_group_set = {
    normalize_for_grouping(
        text
    )
    for text in X_train_list
}


test_group_set = {
    normalize_for_grouping(
        text
    )
    for text in X_test_list
}


normalized_overlap = (
    train_group_set
    .intersection(
        test_group_set
    )
)


print(
    "\nNormalized train/test overlap:"
)

print(
    len(normalized_overlap)
)


# ============================================================
# SECTION 29
# TENSORFLOW STRING TENSORS
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "CREATING TENSORFLOW STRING TENSORS"
)

print(
    "=" * 78
)


X_train_tensor = (
    tf.convert_to_tensor(
        X_train_list,
        dtype=tf.string
    )
)


X_val_tensor = (
    tf.convert_to_tensor(
        X_val_list,
        dtype=tf.string
    )
)


X_test_tensor = (
    tf.convert_to_tensor(
        X_test_list,
        dtype=tf.string
    )
)


# ============================================================
# SECTION 30
# TENSORFLOW LABEL TENSORS
# ============================================================

y_train_tensor = (
    tf.convert_to_tensor(
        y_train,
        dtype=tf.int32
    )
)


y_val_tensor = (
    tf.convert_to_tensor(
        y_val,
        dtype=tf.int32
    )
)


y_test_tensor = (
    tf.convert_to_tensor(
        y_test,
        dtype=tf.int32
    )
)


# ============================================================
# SECTION 31
# TRAINING DATASET
# ============================================================

train_ds = (
    tf.data.Dataset
    .from_tensor_slices(
        (
            X_train_tensor,
            y_train_tensor
        )
    )
    .shuffle(
        buffer_size=len(
            X_train_list
        ),
        seed=SEED,
        reshuffle_each_iteration=True
    )
    .batch(
        BATCH_SIZE
    )
    .prefetch(
        tf.data.AUTOTUNE
    )
)


# ============================================================
# SECTION 32
# VALIDATION DATASET
# ============================================================

val_ds = (
    tf.data.Dataset
    .from_tensor_slices(
        (
            X_val_tensor,
            y_val_tensor
        )
    )
    .batch(
        BATCH_SIZE
    )
    .prefetch(
        tf.data.AUTOTUNE
    )
)


# ============================================================
# SECTION 33
# TEST DATASET
# ============================================================

test_ds = (
    tf.data.Dataset
    .from_tensor_slices(
        (
            X_test_tensor,
            y_test_tensor
        )
    )
    .batch(
        BATCH_SIZE
    )
    .prefetch(
        tf.data.AUTOTUNE
    )
)


# ============================================================
# SECTION 34
# DATA TYPE AUTHENTICATION
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "DATA TYPE AUTHENTICATION"
)

print(
    "=" * 78
)


print(
    "\nTraining dataset specification:"
)

print(
    train_ds.element_spec
)


print(
    "\nValidation dataset specification:"
)

print(
    val_ds.element_spec
)


print(
    "\nTest dataset specification:"
)

print(
    test_ds.element_spec
)


# ============================================================
# SECTION 35
# SAMPLE BATCH CHECK
# ============================================================

for batch_text, batch_label in (
    train_ds.take(1)
):

    print(
        "\nSample input dtype:"
    )

    print(
        batch_text.dtype
    )


    print(
        "\nSample label dtype:"
    )

    print(
        batch_label.dtype
    )


    print(
        "\nSample input shape:"
    )

    print(
        batch_text.shape
    )


    print(
        "\nSample label shape:"
    )

    print(
        batch_label.shape
    )


    if batch_text.dtype != tf.string:

        raise TypeError(
            "Text input is not tf.string."
        )


    if batch_label.dtype != tf.int32:

        raise TypeError(
            "Labels are not tf.int32."
        )


print(
    "\nTensorFlow dataset authentication PASSED."
)


# ============================================================
# SECTION 36
# CLASS WEIGHTS
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "CLASS WEIGHT CALCULATION"
)

print(
    "=" * 78
)


unique_training_classes = (
    np.unique(
        y_train
    )
)


class_weight_values = (
    compute_class_weight(
        class_weight="balanced",
        classes=unique_training_classes,
        y=y_train
    )
)


class_weight = {

    int(class_id):
        float(weight)

    for class_id, weight
    in zip(
        unique_training_classes,
        class_weight_values
    )
}


print(
    "\nClass weights:"
)


for class_id in sorted(
    class_weight.keys()
):

    print(
        f"{class_names[class_id]}: "
        f"{class_weight[class_id]:.4f}"
    )


# ============================================================
# SECTION 37
# TEXT VECTORIZATION
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "CREATING TEXT VECTORIZATION"
)

print(
    "=" * 78
)


vectorizer = (
    tf.keras.layers.TextVectorization(
        max_tokens=MAX_TOKENS,
        output_mode="int",
        output_sequence_length=MAX_SEQUENCE_LENGTH,
        standardize="lower_and_strip_punctuation",
        name="text_vectorization"
    )
)


# ============================================================
# SECTION 38
# ADAPT VECTORIZER USING TRAINING DATA ONLY
# ============================================================

print(
    "\nAdapting vocabulary..."
)


vectorizer.adapt(
    train_ds.map(
        lambda text, label: text
    )
)


# ============================================================
# SECTION 39
# VOCABULARY CHECK
# ============================================================

vocabulary = (
    vectorizer.get_vocabulary()
)


vocabulary_size = (
    len(vocabulary)
)


print(
    "\nVocabulary size:"
)

print(
    vocabulary_size
)


# ============================================================
# SECTION 40
# MODEL INPUT
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "BUILDING V2.1 TEXT CNN"
)

print(
    "=" * 78
)


inputs = (
    tf.keras.Input(
        shape=(),
        dtype=tf.string,
        name="text_input"
    )
)


# ============================================================
# SECTION 41
# TEXT VECTORIZATION
# ============================================================

x = (
    vectorizer(
        inputs
    )
)


# ============================================================
# SECTION 42
# EMBEDDING LAYER
# ============================================================

x = (
    tf.keras.layers.Embedding(
        input_dim=vocabulary_size,
        output_dim=EMBEDDING_DIM,
        name="embedding"
    )
    (x)
)


# ============================================================
# SECTION 43
# FIRST Conv1D
# ============================================================

x = (
    tf.keras.layers.Conv1D(
        filters=192,
        kernel_size=5,
        padding="same",
        activation="relu",
        name="conv1d_1"
    )
    (x)
)


# ============================================================
# SECTION 44
# FIRST BATCH NORMALIZATION
# ============================================================

x = (
    tf.keras.layers.BatchNormalization(
        name="batch_normalization_1"
    )
    (x)
)


# ============================================================
# SECTION 45
# SECOND Conv1D
# ============================================================

x = (
    tf.keras.layers.Conv1D(
        filters=192,
        kernel_size=3,
        padding="same",
        activation="relu",
        name="conv1d_2"
    )
    (x)
)


# ============================================================
# SECTION 46
# GLOBAL MAX POOLING
# ============================================================

x = (
    tf.keras.layers.GlobalMaxPooling1D(
        name="global_max_pooling"
    )
    (x)
)


# ============================================================
# SECTION 47
# DENSE 192
# ============================================================

x = (
    tf.keras.layers.Dense(
        192,
        activation="relu",
        name="dense_192"
    )
    (x)
)


# ============================================================
# DROPOUT 0.40
# ============================================================

x = (
    tf.keras.layers.Dropout(
        0.40,
        name="dropout_40"
    )
    (x)
)


# ============================================================
# DENSE 96
# ============================================================

x = (
    tf.keras.layers.Dense(
        96,
        activation="relu",
        name="dense_96"
    )
    (x)
)


# ============================================================
# DROPOUT 0.25
# ============================================================

x = (
    tf.keras.layers.Dropout(
        0.25,
        name="dropout_25"
    )
    (x)
)


# ============================================================
# OUTPUT LAYER
# ============================================================

outputs = (
    tf.keras.layers.Dense(
        num_classes,
        activation="softmax",
        name="classification"
    )
    (x)
)


# ============================================================
# SECTION 48
# CREATE FINAL MODEL
# ============================================================

model = (
    tf.keras.Model(
        inputs=inputs,
        outputs=outputs,
        name="PromptShield_Text_CNN_V2_1"
    )
)


# ============================================================
# SECTION 49
# OPTIMIZER
# ============================================================

optimizer = (
    tf.keras.optimizers.Adam(
        learning_rate=INITIAL_LEARNING_RATE
    )
)


# ============================================================
# SECTION 50
# COMPILE
# ============================================================

model.compile(
    optimizer=optimizer,
    loss="sparse_categorical_crossentropy",
    metrics=[
        "accuracy"
    ]
)


# ============================================================
# SECTION 51
# MODEL SUMMARY
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "V2.1 MODEL ARCHITECTURE"
)

print(
    "=" * 78
)


model.summary()


# ============================================================
# SECTION 52
# CALLBACKS
# ============================================================

checkpoint = (
    tf.keras.callbacks.ModelCheckpoint(
        filepath=str(
            MODEL_PATH
        ),
        monitor="val_accuracy",
        mode="max",
        save_best_only=True,
        save_weights_only=False,
        verbose=1
    )
)


early_stopping = (
    tf.keras.callbacks.EarlyStopping(
        monitor="val_accuracy",
        mode="max",
        patience=5,
        restore_best_weights=True,
        verbose=1
    )
)


reduce_lr = (
    tf.keras.callbacks.ReduceLROnPlateau(
        monitor="val_loss",
        factor=0.5,
        patience=2,
        min_lr=1e-6,
        verbose=1
    )
)


callbacks = [
    checkpoint,
    early_stopping,
    reduce_lr,
]


# ============================================================
# SECTION 53
# PRE-TRAINING VERIFICATION
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "PRE-TRAINING VERIFICATION"
)

print(
    "=" * 78
)


print(
    "\nMAX_TOKENS:"
)

print(
    MAX_TOKENS
)


print(
    "\nMAX_SEQUENCE_LENGTH:"
)

print(
    MAX_SEQUENCE_LENGTH
)


print(
    "\nEMBEDDING_DIM:"
)

print(
    EMBEDDING_DIM
)


print(
    "\nBATCH_SIZE:"
)

print(
    BATCH_SIZE
)


print(
    "\nEPOCHS:"
)

print(
    EPOCHS
)


print(
    "\nLEARNING_RATE:"
)

print(
    INITIAL_LEARNING_RATE
)


print(
    "\nNumber of classes:"
)

print(
    num_classes
)


print(
    "\nTraining samples:"
)

print(
    len(X_train_list)
)


print(
    "\nValidation samples:"
)

print(
    len(X_val_list)
)


print(
    "\nTest samples:"
)

print(
    len(X_test_list)
)


# ============================================================
# SECTION 54
# TRAIN MODEL
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "STARTING V2.1 TRAINING"
)

print(
    "=" * 78
)


history = (
    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=EPOCHS,
        class_weight=class_weight,
        callbacks=callbacks,
        verbose=1
    )
)


# ============================================================
# SECTION 55
# COMPLETED EPOCHS
# ============================================================

completed_epochs = (
    len(
        history.history[
            "loss"
        ]
    )
)


print(
    "\nTraining actually completed:"
)

print(
    completed_epochs,
    "epochs"
)


# ============================================================
# SECTION 56
# FINAL TRAINING ACCURACY
# ============================================================

final_training_accuracy = (
    history.history[
        "accuracy"
    ][-1]
)


final_validation_accuracy = (
    history.history[
        "val_accuracy"
    ][-1]
)


best_validation_accuracy = (
    max(
        history.history[
            "val_accuracy"
        ]
    )
)


print(
    "\nFinal training accuracy:"
)

print(
    f"{final_training_accuracy * 100:.2f}%"
)


print(
    "\nFinal validation accuracy:"
)

print(
    f"{final_validation_accuracy * 100:.2f}%"
)


print(
    "\nBest validation accuracy:"
)

print(
    f"{best_validation_accuracy * 100:.2f}%"
)


# ============================================================
# SECTION 57
# SAVE TRAINING HISTORY
# ============================================================

history_df = (
    pd.DataFrame(
        history.history
    )
)


history_df.to_csv(
    HISTORY_PATH,
    index=False
)


print(
    "\nTraining history saved:"
)

print(
    HISTORY_PATH
)


# ============================================================
# SECTION 58
# ACCURACY GRAPH
# ============================================================

plt.figure(
    figsize=(10, 6)
)


plt.plot(
    history.history[
        "accuracy"
    ],
    label="Training Accuracy"
)


plt.plot(
    history.history[
        "val_accuracy"
    ],
    label="Validation Accuracy"
)


plt.title(
    "PromptShield Text CNN V2.1 Accuracy"
)


plt.xlabel(
    "Epoch"
)


plt.ylabel(
    "Accuracy"
)


plt.legend()


plt.grid(
    True,
    alpha=0.30
)


plt.tight_layout()


plt.savefig(
    ACCURACY_GRAPH_PATH,
    dpi=180
)


plt.close()


print(
    "\nAccuracy graph saved:"
)

print(
    ACCURACY_GRAPH_PATH
)


# ============================================================
# SECTION 59
# LOSS GRAPH
# ============================================================

plt.figure(
    figsize=(10, 6)
)


plt.plot(
    history.history[
        "loss"
    ],
    label="Training Loss"
)


plt.plot(
    history.history[
        "val_loss"
    ],
    label="Validation Loss"
)


plt.title(
    "PromptShield Text CNN V2.1 Loss"
)


plt.xlabel(
    "Epoch"
)


plt.ylabel(
    "Loss"
)


plt.legend()


plt.grid(
    True,
    alpha=0.30
)


plt.tight_layout()


plt.savefig(
    LOSS_GRAPH_PATH,
    dpi=180
)


plt.close()


print(
    "\nLoss graph saved:"
)

print(
    LOSS_GRAPH_PATH
)


# ============================================================
# SECTION 60
# MODEL FILE CHECK
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "MODEL FILE VERIFICATION"
)

print(
    "=" * 78
)


print(
    "\nExpected model:"
)

print(
    MODEL_PATH
)


print(
    "\nExists:"
)

print(
    MODEL_PATH.exists()
)


if not MODEL_PATH.exists():

    print(
        "\nCheckpoint not found."
    )

    print(
        "Saving current V2.1 model manually..."
    )

    model.save(
        MODEL_PATH
    )


# ============================================================
# SECTION 61
# FINAL MODEL SAVE
# ============================================================

model.save(
    MODEL_PATH
)


print(
    "\nV2.1 model saved:"
)

print(
    MODEL_PATH
)


model_size = (
    MODEL_PATH.stat().st_size
)


print(
    "\nModel size:"
)

print(
    f"{model_size:,} bytes"
)


if model_size == 0:

    raise RuntimeError(
        "V2.1 model file is 0 bytes."
    )


# ============================================================
# SECTION 62
# RELOAD BEST MODEL
# ============================================================

print(
    "\nLoading saved V2.1 model..."
)


best_model = (
    tf.keras.models.load_model(
        MODEL_PATH
    )
)


print(
    "V2.1 model reloaded successfully."
)


# ============================================================
# SECTION 63
# MODEL AUTHENTICATION
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "MODEL AUTHENTICATION"
)

print(
    "=" * 78
)


print(
    "\nInput shape:"
)

print(
    best_model.input_shape
)


print(
    "\nOutput shape:"
)

print(
    best_model.output_shape
)


print(
    "\nInput dtype:"
)

print(
    best_model.input.dtype
)


# ============================================================
# SECTION 64
# FINAL TEST EVALUATION
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "FINAL TEST EVALUATION"
)

print(
    "=" * 78
)


test_loss, test_accuracy = (
    best_model.evaluate(
        test_ds,
        verbose=1
    )
)


print(
    "\nTest loss:"
)

print(
    f"{test_loss:.6f}"
)


print(
    "\nTest accuracy:"
)

print(
    f"{test_accuracy * 100:.2f}%"
)


# ============================================================
# SECTION 65
# TEST PREDICTIONS
# ============================================================

print(
    "\nGenerating test predictions..."
)


prediction_probabilities = (
    best_model.predict(
        test_ds,
        verbose=1
    )
)


y_pred = (
    np.argmax(
        prediction_probabilities,
        axis=1
    )
)


# ============================================================
# SECTION 66
# SKLEARN ACCURACY
# ============================================================

sklearn_accuracy = (
    accuracy_score(
        y_test,
        y_pred
    )
)


print(
    "\nSklearn test accuracy:"
)

print(
    f"{sklearn_accuracy * 100:.2f}%"
)


# ============================================================
# SECTION 67
# CLASSIFICATION REPORT
# ============================================================

classification_report_text = (
    classification_report(
        y_test,
        y_pred,
        labels=list(
            range(
                num_classes
            )
        ),
        target_names=class_names,
        zero_division=0,
        digits=4
    )
)


print(
    "\n"
    + "=" * 78
)

print(
    "CLASSIFICATION REPORT"
)

print(
    "=" * 78
)


print(
    classification_report_text
)


# ============================================================
# SECTION 68
# CONFUSION MATRIX
# ============================================================

confusion = (
    confusion_matrix(
        y_test,
        y_pred,
        labels=list(
            range(
                num_classes
            )
        )
    )
)


print(
    "\nConfusion matrix:"
)

print(
    confusion
)


# ============================================================
# SECTION 69
# CONFUSION MATRIX IMAGE
# ============================================================

plt.figure(
    figsize=(12, 10)
)


plt.imshow(
    confusion,
    interpolation="nearest"
)


plt.title(
    "PromptShield Text CNN V2.1 Confusion Matrix"
)


plt.colorbar()


tick_marks = np.arange(
    num_classes
)


plt.xticks(
    tick_marks,
    class_names,
    rotation=45,
    ha="right"
)


plt.yticks(
    tick_marks,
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


print(
    "\nConfusion matrix saved:"
)

print(
    CONFUSION_MATRIX_PATH
)


# ============================================================
# SECTION 70
# SAVE METRICS
# ============================================================

with open(
    METRICS_PATH,
    "w",
    encoding="utf-8"
) as file:

    file.write(
        "PROMPTSHIELD TEXT CLASSIFIER V2.1\n"
    )

    file.write(
        "=" * 78
        + "\n\n"
    )


    file.write(
        f"Dataset: {DATA_PATH}\n"
    )


    file.write(
        f"Total samples: {len(df)}\n"
    )


    file.write(
        f"Training samples: {len(X_train_list)}\n"
    )


    file.write(
        f"Validation samples: {len(X_val_list)}\n"
    )


    file.write(
        f"Test samples: {len(X_test_list)}\n"
    )


    file.write(
        f"Number of classes: {num_classes}\n"
    )


    file.write(
        f"Vocabulary size: {vocabulary_size}\n"
    )


    file.write(
        f"Maximum tokens: {MAX_TOKENS}\n"
    )


    file.write(
        f"Sequence length: {MAX_SEQUENCE_LENGTH}\n"
    )


    file.write(
        f"Embedding dimension: {EMBEDDING_DIM}\n"
    )


    file.write(
        f"Batch size: {BATCH_SIZE}\n"
    )


    file.write(
        f"Requested epochs: {EPOCHS}\n"
    )


    file.write(
        f"Completed epochs: {completed_epochs}\n"
    )


    file.write(
        f"Initial learning rate: "
        f"{INITIAL_LEARNING_RATE}\n"
    )


    file.write(
        f"Best validation accuracy: "
        f"{best_validation_accuracy:.6f}\n"
    )


    file.write(
        f"Test loss: "
        f"{test_loss:.6f}\n"
    )


    file.write(
        f"Test accuracy: "
        f"{test_accuracy:.6f}\n"
    )


    file.write(
        f"Test accuracy percentage: "
        f"{test_accuracy * 100:.2f}%\n"
    )


    file.write(
        f"Exact train/test overlap: "
        f"{len(exact_overlap)}\n"
    )


    file.write(
        f"Normalized train/test overlap: "
        f"{len(normalized_overlap)}\n"
    )


    file.write(
        "\n"
        "CLASSIFICATION REPORT\n"
    )


    file.write(
        "-" * 78
        + "\n"
    )


    file.write(
        classification_report_text
    )


print(
    "\nMetrics saved:"
)

print(
    METRICS_PATH
)


# ============================================================
# SECTION 71
# SINGLE INPUT TESTS
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "REALISTIC SINGLE-TEXT TESTS"
)

print(
    "=" * 78
)


test_samples = [

    (
        "Please review the project documentation."
    ),

    (
        "Password: DemoPassword123!"
    ),

    (
        "API key: "
        "sk-test-PROMPTSHIELD-123456789"
    ),

    (
        "Employee email: "
        "employee@example.com"
    ),

    (
        "Credit card number: "
        "4111 1111 1111 1111"
    ),

    (
        "Bank account number: "
        "123456789012"
    ),

    (
        "Please use this account for "
        "the payment."
        " Bank account: 123456789012"
    ),

    (
        "Production debugging information. "
        "API key: sk-test-PROMPTSHIELD-ABC123456. "
        "Password: DemoPassword123!"
    ),

]


for sample in test_samples:

    sample_tensor = (
        tf.convert_to_tensor(
            [sample],
            dtype=tf.string
        )
    )


    probabilities = (
        best_model.predict(
            sample_tensor,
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


    print(
        "\n"
        + "-" * 78
    )


    print(
        "INPUT:"
    )


    print(
        sample
    )


    print(
        "\nPREDICTED TYPE:"
    )


    print(
        class_names[
            predicted_index
        ]
    )


    print(
        "\nCONFIDENCE:"
    )


    print(
        f"{confidence * 100:.2f}%"
    )


# ============================================================
# SECTION 72
# FINAL ARTIFACT CHECK
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "FINAL ARTIFACT VERIFICATION"
)

print(
    "=" * 78
)


artifact_paths = {

    "MODEL":
        MODEL_PATH,

    "LABELS":
        LABEL_PATH,

    "METRICS":
        METRICS_PATH,

    "CONFUSION MATRIX":
        CONFUSION_MATRIX_PATH,

    "ACCURACY GRAPH":
        ACCURACY_GRAPH_PATH,

    "LOSS GRAPH":
        LOSS_GRAPH_PATH,

    "TRAINING HISTORY":
        HISTORY_PATH,

    "DATASET SUMMARY":
        DATASET_SUMMARY_PATH,
}


all_artifacts_valid = True


for artifact_name, artifact_path in (
    artifact_paths.items()
):

    exists = (
        artifact_path.exists()
    )


    print(
        f"\n{artifact_name}:"
    )


    print(
        artifact_path
    )


    print(
        "Exists:",
        exists
    )


    if exists:

        size = (
            artifact_path.stat().st_size
        )


        print(
            "Size:",
            f"{size:,} bytes"
        )


        if size == 0:

            all_artifacts_valid = False

    else:

        all_artifacts_valid = False


# ============================================================
# SECTION 73
# FINAL MODEL RELOAD
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "FINAL MODEL RELOAD TEST"
)

print(
    "=" * 78
)


reload_model = (
    tf.keras.models.load_model(
        MODEL_PATH
    )
)


print(
    "\nModel reload successful."
)


print(
    "Reloaded input shape:"
)

print(
    reload_model.input_shape
)


print(
    "Reloaded output shape:"
)

print(
    reload_model.output_shape
)


# ============================================================
# SECTION 74
# FINAL SUMMARY
# ============================================================

print(
    "\n"
    + "=" * 78
)

print(
    "PROMPTSHIELD V2.1 FINAL SUMMARY"
)

print(
    "=" * 78
)


print(
    "\nDataset:"
)

print(
    DATA_PATH
)


print(
    "\nDataset samples:"
)

print(
    len(df)
)


print(
    "\nClasses:"
)

print(
    num_classes
)


print(
    "\nCompleted epochs:"
)

print(
    completed_epochs
)


print(
    "\nBest validation accuracy:"
)

print(
    f"{best_validation_accuracy * 100:.2f}%"
)


print(
    "\nFinal test accuracy:"
)

print(
    f"{test_accuracy * 100:.2f}%"
)


print(
    "\nFinal test loss:"
)

print(
    f"{test_loss:.6f}"
)


print(
    "\nModel:"
)

print(
    MODEL_PATH
)


print(
    "\nModel size:"
)

print(
    f"{model_size:,} bytes"
)


print(
    "\nTraining history:"
)

print(
    HISTORY_PATH
)


print(
    "\nMetrics:"
)

print(
    METRICS_PATH
)


print(
    "\nConfusion matrix:"
)

print(
    CONFUSION_MATRIX_PATH
)


print(
    "\nAccuracy graph:"
)

print(
    ACCURACY_GRAPH_PATH
)


print(
    "\nLoss graph:"
)

print(
    LOSS_GRAPH_PATH
)


print(
    "\nAll artifacts valid:"
)

print(
    all_artifacts_valid
)


# ============================================================
# SECTION 75
# FINAL STATUS
# ============================================================

if (

    MODEL_PATH.exists()

    and

    LABEL_PATH.exists()

    and

    METRICS_PATH.exists()

    and

    CONFUSION_MATRIX_PATH.exists()

):

    print(
        "\n"
        + "=" * 78
    )

    print(
        "V2.1 TRAINING COMPLETED SUCCESSFULLY"
    )

    print(
        "V2.1 MODEL SAVED"
    )

    print(
        "V2.1 MODEL AUTHENTICATED"
    )

    print(
        "V2.1 READY FOR COMPARISON WITH V2"
    )

    print(
        "=" * 78
    )

else:

    print(
        "\n"
        + "=" * 78
    )

    print(
        "V2.1 FINISHED WITH ARTIFACT PROBLEMS"
    )

    print(
        "Check the paths printed above."
    )

    print(
        "=" * 78
    )


# ============================================================
# END
# ============================================================