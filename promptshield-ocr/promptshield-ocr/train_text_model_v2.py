# ============================================================
# PROMPTSHIELD TEXT CLASSIFIER V2
# COMPLETE TRAINING + VALIDATION + TESTING PIPELINE
# ============================================================
#
# PURPOSE
# -------
# This program trains PromptShield's second-generation
# text classification model using the hybrid dataset:
#
#     data/processed/hybrid_text_dataset.csv
#
# The model is designed to classify text into sensitive-data
# categories such as:
#
#     API_KEY
#     AWS_KEY
#     BANK_ACCOUNT
#     CREDIT_CARD
#     EMAIL
#     PASSWORD
#     PERSONAL_ID
#     PHONE
#     SAFE
#     SECRET_TOKEN
#
# IMPORTANT
# ---------
# This file is intentionally self-contained.
#
# Do NOT mix it with older versions of train_text_model_v2.py.
#
# The model contains its own TextVectorization layer, so the
# resulting .keras file can later be loaded directly by
# text_classifier_v2.py without requiring a separate tokenizer.
#
# ============================================================


# ============================================================
# SECTION 1
# IMPORTS
# ============================================================

from pathlib import Path

import json
import re
import random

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
# BASIC CONFIGURATION
# ============================================================

SEED = 42

MAX_TOKENS = 20000

MAX_SEQUENCE_LENGTH = 120

EMBEDDING_DIM = 128

BATCH_SIZE = 64

EPOCHS = 20

INITIAL_LEARNING_RATE = 0.0005

VALIDATION_TEST_RATIO = 0.30

FINAL_TEST_RATIO = 0.50


# ============================================================
# SECTION 3
# PROJECT DIRECTORY
# ============================================================

BASE_DIR = Path(__file__).resolve().parent


# ============================================================
# SECTION 4
# DATA PATH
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
# SECTION 5
# MODEL AND REPORT DIRECTORIES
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
# SECTION 6
# OUTPUT PATHS
# ============================================================

MODEL_PATH = (
    MODEL_DIR
    / "promptshield_text_classifier_v2.keras"
)


LABEL_PATH = (
    MODEL_DIR
    / "text_label_classes_v2.json"
)


METRICS_PATH = (
    REPORT_DIR
    / "text_metrics_v2.txt"
)


CONFUSION_MATRIX_PATH = (
    REPORT_DIR
    / "confusion_matrix_v2.png"
)


TRAINING_HISTORY_PATH = (
    REPORT_DIR
    / "text_training_history_v2.csv"
)


ACCURACY_GRAPH_PATH = (
    REPORT_DIR
    / "text_accuracy_v2.png"
)


LOSS_GRAPH_PATH = (
    REPORT_DIR
    / "text_loss_v2.png"
)


DATASET_SUMMARY_PATH = (
    REPORT_DIR
    / "text_dataset_summary_v2.txt"
)


# ============================================================
# SECTION 7
# RANDOM SEEDS
# ============================================================

random.seed(
    SEED
)


np.random.seed(
    SEED
)


tf.random.set_seed(
    SEED
)


# ============================================================
# SECTION 8
# TENSORFLOW INFORMATION
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "PROMPTSHIELD TEXT CLASSIFIER V2"
)

print(
    "=" * 72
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
# CHECK DATASET PATH
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "DATASET PATH VERIFICATION"
)

print(
    "=" * 72
)


print(
    "\nExpected hybrid dataset:"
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
        "\nHybrid dataset was not found.\n\n"
        f"Expected:\n{DATA_PATH}\n\n"
        "Run prepare_hybrid_dataset.py first."
    )


# ============================================================
# SECTION 10
# FILE INFORMATION
# ============================================================

dataset_file_size = (
    DATA_PATH.stat().st_size
)


print(
    "\nDataset file size:"
)

print(
    f"{dataset_file_size:,} bytes"
)


if dataset_file_size == 0:

    raise RuntimeError(
        "The hybrid CSV exists but its size is 0 bytes."
    )


# ============================================================
# SECTION 11
# LOAD CSV
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "LOADING HYBRID DATASET"
)

print(
    "=" * 72
)


df = pd.read_csv(
    DATA_PATH
)


print(
    "\nDataset loaded successfully."
)


print(
    "\nOriginal shape:"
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
# SECTION 12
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
        "\nRequired columns are missing:\n"
        f"{sorted(missing_columns)}\n\n"
        f"Columns found:\n{df.columns.tolist()}"
    )


print(
    "\nRequired columns verified."
)


# ============================================================
# SECTION 13
# DATASET CLEANING
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "DATASET CLEANING"
)

print(
    "=" * 72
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


rows_after_null_cleaning = (
    len(df)
)


print(
    "\nRows before cleaning:"
)

print(
    rows_before_cleaning
)


print(
    "\nRows after null/empty cleaning:"
)

print(
    rows_after_null_cleaning
)


# ============================================================
# SECTION 14
# EXACT DUPLICATE REMOVAL
# ============================================================

rows_before_duplicates = (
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


rows_after_duplicates = (
    len(df)
)


duplicates_removed = (
    rows_before_duplicates
    - rows_after_duplicates
)


print(
    "\nExact duplicate rows removed:"
)

print(
    duplicates_removed
)


# ============================================================
# SECTION 15
# CLASS DISTRIBUTION
# ============================================================

class_distribution = (
    df["label"]
    .value_counts()
)


print(
    "\n" + "=" * 72
)

print(
    "CLASS DISTRIBUTION"
)

print(
    "=" * 72
)


print(
    class_distribution
)


# ============================================================
# SECTION 16
# LABEL ENCODING
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "LABEL ENCODING"
)

print(
    "=" * 72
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
# SECTION 17
# SAVE CLASS NAMES
# ============================================================

with open(
    LABEL_PATH,
    "w",
    encoding="utf-8"
) as label_file:

    json.dump(
        class_names,
        label_file,
        indent=4
    )


print(
    "\nClass labels saved to:"
)

print(
    LABEL_PATH
)


# ============================================================
# SECTION 18
# EXTRACT TEXT
# ============================================================

texts = (
    df["text"]
    .astype(str)
    .tolist()
)


labels = (
    encoded_labels
    .tolist()
)


print(
    "\nTotal text samples:"
)

print(
    len(texts)
)


# ============================================================
# SECTION 19
# NORMALIZATION FUNCTION
# ============================================================

def normalize_for_grouping(
    text
):

    text = (
        str(text)
        .lower()
    )


    # --------------------------------------------------------
    # Normalize email addresses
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
    # Normalize long numeric values
    # --------------------------------------------------------

    text = re.sub(
        r"\b\d{3,}\b",
        "<NUMBER>",
        text
    )


    # --------------------------------------------------------
    # Normalize long alphanumeric secrets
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
        text
        .strip()
    )


# ============================================================
# SECTION 20
# CREATE GROUP IDENTIFIERS
# ============================================================

print(
    "\nCreating normalized grouping identifiers..."
)


groups = [
    normalize_for_grouping(
        text
    )
    for text in texts
]


groups = np.asarray(
    groups,
    dtype=str
)


# ============================================================
# SECTION 21
# PRE-SPLIT GROUP STATISTICS
# ============================================================

unique_groups = (
    len(
        set(groups)
    )
)


print(
    "\nUnique normalized groups:"
)

print(
    unique_groups
)


print(
    "\nTotal samples:"
)

print(
    len(groups)
)


# ============================================================
# SECTION 22
# DATASET SUMMARY FILE
# ============================================================

with open(
    DATASET_SUMMARY_PATH,
    "w",
    encoding="utf-8"
) as summary_file:

    summary_file.write(
        "PROMPTSHIELD TEXT MODEL V2 DATASET SUMMARY\n"
    )

    summary_file.write(
        "=" * 72
        + "\n\n"
    )

    summary_file.write(
        f"Dataset path: {DATA_PATH}\n"
    )

    summary_file.write(
        f"Rows before cleaning: {rows_before_cleaning}\n"
    )

    summary_file.write(
        f"Rows after cleaning: {len(df)}\n"
    )

    summary_file.write(
        f"Exact duplicates removed: {duplicates_removed}\n"
    )

    summary_file.write(
        f"Number of classes: {num_classes}\n"
    )

    summary_file.write(
        f"Unique normalized groups: {unique_groups}\n\n"
    )

    summary_file.write(
        "CLASS DISTRIBUTION\n"
    )

    summary_file.write(
        "-" * 40
        + "\n"
    )

    for label_name, count in (
        class_distribution.items()
    ):

        summary_file.write(
            f"{label_name}: {count}\n"
        )


print(
    "\nDataset summary saved to:"
)

print(
    DATASET_SUMMARY_PATH
)


# ============================================================
# SECTION 23
# LEAKAGE-AWARE FIRST SPLIT
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "LEAKAGE-AWARE DATA SPLITTING"
)

print(
    "=" * 72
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
# SECTION 24
# FIRST SPLIT DATA
# ============================================================

X_train_list = [
    texts[index]
    for index in train_indices
]


y_train_array = (
    encoded_labels[
        train_indices
    ]
)


X_temp_list = [
    texts[index]
    for index in temp_indices
]


y_temp_array = (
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
# SECTION 25
# SECOND SPLIT
# ============================================================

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
            y_temp_array,
            groups=groups_temp
        )
    )
)


# ============================================================
# SECTION 26
# FINAL TRAIN / VALIDATION / TEST DATA
# ============================================================

X_val_list = [
    X_temp_list[index]
    for index in validation_indices
]


y_val_array = (
    y_temp_array[
        validation_indices
    ]
)


X_test_list = [
    X_temp_list[index]
    for index in test_indices
]


y_test_array = (
    y_temp_array[
        test_indices
    ]
)


# ============================================================
# SECTION 27
# CONVERT LABEL ARRAYS
# ============================================================

y_train_array = np.asarray(
    y_train_array,
    dtype=np.int32
)


y_val_array = np.asarray(
    y_val_array,
    dtype=np.int32
)


y_test_array = np.asarray(
    y_test_array,
    dtype=np.int32
)


# ============================================================
# SECTION 28
# SPLIT INFORMATION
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
# SECTION 29
# CHECK EMPTY SPLITS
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
# SECTION 30
# NORMALIZED LEAKAGE CHECK
# ============================================================

train_group_set = {
    normalize_for_grouping(text)
    for text in X_train_list
}


test_group_set = {
    normalize_for_grouping(text)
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


if len(normalized_overlap) == 0:

    print(
        "\nLeakage check passed."
    )

else:

    print(
        "\nWARNING:"
    )

    print(
        "Some normalized patterns overlap."
    )


# ============================================================
# SECTION 31
# EXACT TRAIN / TEST TEXT CHECK
# ============================================================

exact_train_set = (
    set(X_train_list)
)


exact_test_set = (
    set(X_test_list)
)


exact_overlap = (
    exact_train_set
    .intersection(
        exact_test_set
    )
)


print(
    "\nExact train/test text overlap:"
)

print(
    len(exact_overlap)
)


if len(exact_overlap) != 0:

    raise RuntimeError(
        "Exact text leakage detected between "
        "training and testing data."
    )


# ============================================================
# SECTION 32
# CLASS COVERAGE CHECK
# ============================================================

train_classes = (
    set(
        y_train_array.tolist()
    )
)


validation_classes = (
    set(
        y_val_array.tolist()
    )
)


test_classes = (
    set(
        y_test_array.tolist()
    )
)


missing_train_classes = (
    set(range(num_classes))
    - train_classes
)


missing_validation_classes = (
    set(range(num_classes))
    - validation_classes
)


missing_test_classes = (
    set(range(num_classes))
    - test_classes
)


print(
    "\nMissing classes from training:"
)

print(
    [
        class_names[index]
        for index in missing_train_classes
    ]
)


print(
    "\nMissing classes from validation:"
)

print(
    [
        class_names[index]
        for index in missing_validation_classes
    ]
)


print(
    "\nMissing classes from test:"
)

print(
    [
        class_names[index]
        for index in missing_test_classes
    ]
)


# ============================================================
# SECTION 33
# IMPORTANT CLASS CHECK
# ============================================================

if len(
    missing_train_classes
) > 0:

    raise RuntimeError(
        "At least one class is missing from training data."
    )


if len(
    missing_test_classes
) > 0:

    print(
        "\nWARNING:"
    )

    print(
        "Some classes are absent from the test split."
    )

    print(
        "The classification report will still include "
        "all configured classes with zero_division=0."
    )


# ============================================================
# SECTION 34
# CREATE TENSORFLOW STRING TENSORS
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "CREATING TENSORFLOW INPUT TENSORS"
)

print(
    "=" * 72
)


X_train_tensor = (
    tf.constant(
        X_train_list,
        dtype=tf.string
    )
)


X_val_tensor = (
    tf.constant(
        X_val_list,
        dtype=tf.string
    )
)


X_test_tensor = (
    tf.constant(
        X_test_list,
        dtype=tf.string
    )
)


# ============================================================
# SECTION 35
# CREATE TENSORFLOW LABEL TENSORS
# ============================================================

y_train_tensor = (
    tf.convert_to_tensor(
        y_train_array,
        dtype=tf.int32
    )
)


y_val_tensor = (
    tf.convert_to_tensor(
        y_val_array,
        dtype=tf.int32
    )
)


y_test_tensor = (
    tf.convert_to_tensor(
        y_test_array,
        dtype=tf.int32
    )
)


# ============================================================
# SECTION 36
# BUILD TRAIN DATASET
# ============================================================

train_dataset = (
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
# SECTION 37
# BUILD VALIDATION DATASET
# ============================================================

validation_dataset = (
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
# SECTION 38
# BUILD TEST DATASET
# ============================================================

test_dataset = (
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
# SECTION 39
# DATASET SPECIFICATION CHECK
# ============================================================

print(
    "\nTraining dataset specification:"
)

print(
    train_dataset.element_spec
)


print(
    "\nValidation dataset specification:"
)

print(
    validation_dataset.element_spec
)


print(
    "\nTesting dataset specification:"
)

print(
    test_dataset.element_spec
)


# ============================================================
# SECTION 40
# SAMPLE BATCH AUTHENTICATION
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "DATA TYPE AUTHENTICATION"
)

print(
    "=" * 72
)


for sample_inputs, sample_labels in (
    train_dataset.take(1)
):

    print(
        "\nInput dtype:"
    )

    print(
        sample_inputs.dtype
    )


    print(
        "\nLabel dtype:"
    )

    print(
        sample_labels.dtype
    )


    print(
        "\nInput shape:"
    )

    print(
        sample_inputs.shape
    )


    print(
        "\nLabel shape:"
    )

    print(
        sample_labels.shape
    )


    if (
        sample_inputs.dtype
        != tf.string
    ):

        raise TypeError(
            "Training input is not tf.string."
        )


    if (
        sample_labels.dtype
        != tf.int32
    ):

        raise TypeError(
            "Training labels are not tf.int32."
        )


print(
    "\nTensorFlow data authentication passed."
)


# ============================================================
# SECTION 41
# CLASS WEIGHTS
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "CALCULATING CLASS WEIGHTS"
)

print(
    "=" * 72
)


present_training_classes = (
    np.unique(
        y_train_array
    )
)


class_weight_values = (
    compute_class_weight(
        class_weight="balanced",
        classes=present_training_classes,
        y=y_train_array
    )
)


class_weight = {
    int(class_id): float(weight)
    for class_id, weight in zip(
        present_training_classes,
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
# SECTION 42
# TEXT VECTORIZATION LAYER
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "CREATING TEXT VECTORIZATION"
)

print(
    "=" * 72
)


vectorizer = (
    tf.keras.layers.TextVectorization(
        max_tokens=MAX_TOKENS,
        output_mode="int",
        output_sequence_length=MAX_SEQUENCE_LENGTH,
        standardize="lower_and_strip_punctuation"
    )
)


# ============================================================
# SECTION 43
# ADAPT VECTORIZER
# ============================================================

print(
    "\nAdapting vectorizer using training text only..."
)


vectorizer.adapt(
    train_dataset.map(
        lambda text, label: text
    )
)


# ============================================================
# SECTION 44
# VOCABULARY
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
# SECTION 45
# MODEL INPUT
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "BUILDING TEXT CNN V2"
)

print(
    "=" * 72
)


inputs = (
    tf.keras.Input(
        shape=(),
        dtype=tf.string,
        name="text_input"
    )
)


# ============================================================
# SECTION 46
# VECTORIZATION
# ============================================================

x = (
    vectorizer(
        inputs
    )
)


# ============================================================
# SECTION 47
# EMBEDDING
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
# SECTION 48
# FIRST CONVOLUTION
# ============================================================

x = (
    tf.keras.layers.Conv1D(
        filters=128,
        kernel_size=5,
        activation="relu",
        padding="same",
        name="conv_1"
    )
    (x)
)


# ============================================================
# SECTION 49
# FIRST BATCH NORMALIZATION
# ============================================================

x = (
    tf.keras.layers.BatchNormalization(
        name="batch_norm_1"
    )
    (x)
)


# ============================================================
# SECTION 50
# SECOND CONVOLUTION
# ============================================================

x = (
    tf.keras.layers.Conv1D(
        filters=128,
        kernel_size=3,
        activation="relu",
        padding="same",
        name="conv_2"
    )
    (x)
)


# ============================================================
# SECTION 51
# GLOBAL MAX POOLING
# ============================================================

x = (
    tf.keras.layers.GlobalMaxPooling1D(
        name="global_max_pool"
    )
    (x)
)


# ============================================================
# SECTION 52
# FIRST DENSE
# ============================================================

x = (
    tf.keras.layers.Dense(
        128,
        activation="relu",
        name="dense_1"
    )
    (x)
)


# ============================================================
# SECTION 53
# FIRST DROPOUT
# ============================================================

x = (
    tf.keras.layers.Dropout(
        0.35,
        name="dropout_1"
    )
    (x)
)


# ============================================================
# SECTION 54
# SECOND DENSE
# ============================================================

x = (
    tf.keras.layers.Dense(
        64,
        activation="relu",
        name="dense_2"
    )
    (x)
)


# ============================================================
# SECTION 55
# SECOND DROPOUT
# ============================================================

x = (
    tf.keras.layers.Dropout(
        0.25,
        name="dropout_2"
    )
    (x)
)


# ============================================================
# SECTION 56
# OUTPUT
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
# SECTION 57
# CREATE MODEL
# ============================================================

model = (
    tf.keras.Model(
        inputs=inputs,
        outputs=outputs,
        name="PromptShield_Text_CNN_V2"
    )
)


# ============================================================
# SECTION 58
# COMPILE MODEL
# ============================================================

optimizer = (
    tf.keras.optimizers.Adam(
        learning_rate=INITIAL_LEARNING_RATE
    )
)


model.compile(
    optimizer=optimizer,
    loss="sparse_categorical_crossentropy",
    metrics=[
        "accuracy"
    ]
)


# ============================================================
# SECTION 59
# MODEL SUMMARY
# ============================================================

print(
    "\nModel architecture:"
)


model.summary()


# ============================================================
# SECTION 60
# MODEL OUTPUT CHECK
# ============================================================

print(
    "\nModel input:"
)

print(
    model.input
)


print(
    "\nModel output:"
)

print(
    model.output
)


# ============================================================
# SECTION 61
# CALLBACK DIRECTORY CHECK
# ============================================================

MODEL_DIR.mkdir(
    parents=True,
    exist_ok=True
)


# ============================================================
# SECTION 62
# MODEL CHECKPOINT
# ============================================================

model_checkpoint = (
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


# ============================================================
# SECTION 63
# EARLY STOPPING
# ============================================================

early_stopping = (
    tf.keras.callbacks.EarlyStopping(
        monitor="val_accuracy",
        mode="max",
        patience=4,
        restore_best_weights=True,
        verbose=1
    )
)


# ============================================================
# SECTION 64
# LEARNING RATE REDUCTION
# ============================================================

reduce_learning_rate = (
    tf.keras.callbacks.ReduceLROnPlateau(
        monitor="val_loss",
        factor=0.5,
        patience=2,
        min_lr=0.00001,
        verbose=1
    )
)


# ============================================================
# SECTION 65
# CALLBACK LIST
# ============================================================

callbacks = [
    model_checkpoint,
    early_stopping,
    reduce_learning_rate,
]


# ============================================================
# SECTION 66
# PRE-TRAINING FINAL CHECK
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "PRE-TRAINING VALIDATION"
)

print(
    "=" * 72
)


print(
    "\nTraining input dtype:"
)

print(
    train_dataset.element_spec[0].dtype
)


print(
    "\nTraining label dtype:"
)

print(
    train_dataset.element_spec[1].dtype
)


print(
    "\nValidation input dtype:"
)

print(
    validation_dataset.element_spec[0].dtype
)


print(
    "\nTest input dtype:"
)

print(
    test_dataset.element_spec[0].dtype
)


print(
    "\nModel output classes:"
)

print(
    num_classes
)


print(
    "\nDataset pipeline ready."
)


# ============================================================
# SECTION 67
# START TRAINING
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "STARTING V2 TRAINING"
)

print(
    "=" * 72
)


history = (
    model.fit(
        train_dataset,
        validation_data=validation_dataset,
        epochs=EPOCHS,
        class_weight=class_weight,
        callbacks=callbacks,
        verbose=1
    )
)


# ============================================================
# SECTION 68
# TRAINING HISTORY LENGTH
# ============================================================

completed_epochs = (
    len(
        history.history[
            "loss"
        ]
    )
)


print(
    "\nTraining epochs completed:"
)

print(
    completed_epochs
)


# ============================================================
# SECTION 69
# SAVE TRAINING HISTORY
# ============================================================

history_df = (
    pd.DataFrame(
        history.history
    )
)


history_df.to_csv(
    TRAINING_HISTORY_PATH,
    index=False
)


print(
    "\nTraining history saved to:"
)

print(
    TRAINING_HISTORY_PATH
)


# ============================================================
# SECTION 70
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
    "PromptShield Text CNN V2 Accuracy"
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
    alpha=0.3
)


plt.tight_layout()


plt.savefig(
    ACCURACY_GRAPH_PATH,
    dpi=180
)


plt.close()


print(
    "\nAccuracy graph saved to:"
)

print(
    ACCURACY_GRAPH_PATH
)


# ============================================================
# SECTION 71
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
    "PromptShield Text CNN V2 Loss"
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
    alpha=0.3
)


plt.tight_layout()


plt.savefig(
    LOSS_GRAPH_PATH,
    dpi=180
)


plt.close()


print(
    "\nLoss graph saved to:"
)

print(
    LOSS_GRAPH_PATH
)


# ============================================================
# SECTION 72
# CHECK MODEL CHECKPOINT
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "SAVED MODEL VERIFICATION"
)

print(
    "=" * 72
)


print(
    "\nModel path:"
)

print(
    MODEL_PATH
)


print(
    "\nModel exists:"
)

print(
    MODEL_PATH.exists()
)


if not MODEL_PATH.exists():

    print(
        "\nCheckpoint was not created."
    )

    print(
        "Saving current model manually..."
    )

    model.save(
        MODEL_PATH
    )


# ============================================================
# SECTION 73
# FINAL MODEL SAVE
# ============================================================

model.save(
    MODEL_PATH
)


print(
    "\nModel saved successfully."
)


print(
    "\nModel file size:"
)


print(
    f"{MODEL_PATH.stat().st_size:,} bytes"
)


if MODEL_PATH.stat().st_size == 0:

    raise RuntimeError(
        "Saved model file has zero bytes."
    )


# ============================================================
# SECTION 74
# LOAD BEST MODEL
# ============================================================

print(
    "\nLoading saved V2 model..."
)


best_model = (
    tf.keras.models.load_model(
        MODEL_PATH
    )
)


print(
    "Saved model loaded successfully."
)


# ============================================================
# SECTION 75
# MODEL AUTHENTICATION
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "MODEL AUTHENTICATION"
)

print(
    "=" * 72
)


print(
    "\nModel input:"
)

print(
    best_model.input
)


print(
    "\nModel output:"
)

print(
    best_model.output
)


print(
    "\nInput dtype:"
)


print(
    best_model.input.dtype
)


print(
    "\nOutput shape:"
)

print(
    best_model.output_shape
)


# ============================================================
# SECTION 76
# TEST EVALUATION
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "FINAL TEST EVALUATION"
)

print(
    "=" * 72
)


test_loss, test_accuracy = (
    best_model.evaluate(
        test_dataset,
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
# SECTION 77
# PREDICTIONS
# ============================================================

print(
    "\nGenerating test predictions..."
)


prediction_probabilities = (
    best_model.predict(
        test_dataset,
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
# SECTION 78
# SKLEARN ACCURACY
# ============================================================

sklearn_accuracy = (
    accuracy_score(
        y_test_array,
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
# SECTION 79
# CLASSIFICATION REPORT
# ============================================================

classification_report_text = (
    classification_report(
        y_test_array,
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
    "\n" + "=" * 72
)

print(
    "CLASSIFICATION REPORT"
)

print(
    "=" * 72
)


print(
    classification_report_text
)


# ============================================================
# SECTION 80
# CONFUSION MATRIX
# ============================================================

confusion = (
    confusion_matrix(
        y_test_array,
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
# SECTION 81
# SAVE CONFUSION MATRIX
# ============================================================

plt.figure(
    figsize=(12, 10)
)


plt.imshow(
    confusion,
    interpolation="nearest"
)


plt.title(
    "PromptShield Text CNN V2 Confusion Matrix"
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
    "\nConfusion matrix saved to:"
)

print(
    CONFUSION_MATRIX_PATH
)


# ============================================================
# SECTION 82
# SAVE METRICS FILE
# ============================================================

with open(
    METRICS_PATH,
    "w",
    encoding="utf-8"
) as metrics_file:

    metrics_file.write(
        "PROMPTSHIELD TEXT CLASSIFIER V2\n"
    )

    metrics_file.write(
        "=" * 72
        + "\n\n"
    )

    metrics_file.write(
        f"Dataset: {DATA_PATH}\n"
    )

    metrics_file.write(
        f"Total cleaned samples: {len(df)}\n"
    )

    metrics_file.write(
        f"Training samples: {len(X_train_list)}\n"
    )

    metrics_file.write(
        f"Validation samples: {len(X_val_list)}\n"
    )

    metrics_file.write(
        f"Test samples: {len(X_test_list)}\n"
    )

    metrics_file.write(
        f"Number of classes: {num_classes}\n"
    )

    metrics_file.write(
        f"Vocabulary size: {vocabulary_size}\n"
    )

    metrics_file.write(
        f"Epochs completed: {completed_epochs}\n"
    )

    metrics_file.write(
        f"Normalized train/test overlap: "
        f"{len(normalized_overlap)}\n"
    )

    metrics_file.write(
        f"Exact train/test overlap: "
        f"{len(exact_overlap)}\n"
    )

    metrics_file.write(
        f"Test loss: {test_loss:.6f}\n"
    )

    metrics_file.write(
        f"Test accuracy: {test_accuracy:.6f}\n"
    )

    metrics_file.write(
        f"Test accuracy percentage: "
        f"{test_accuracy * 100:.2f}%\n"
    )

    metrics_file.write(
        f"Sklearn accuracy: "
        f"{sklearn_accuracy:.6f}\n"
    )

    metrics_file.write(
        f"Sklearn accuracy percentage: "
        f"{sklearn_accuracy * 100:.2f}%\n\n"
    )

    metrics_file.write(
        "CLASSIFICATION REPORT\n"
    )

    metrics_file.write(
        "-" * 72
        + "\n"
    )

    metrics_file.write(
        classification_report_text
    )


print(
    "\nMetrics saved to:"
)

print(
    METRICS_PATH
)


# ============================================================
# SECTION 83
# SAVE FINAL LABEL FILE AGAIN
# ============================================================

with open(
    LABEL_PATH,
    "w",
    encoding="utf-8"
) as label_file:

    json.dump(
        class_names,
        label_file,
        indent=4
    )


print(
    "\nLabels saved to:"
)

print(
    LABEL_PATH
)


# ============================================================
# SECTION 84
# FINAL ARTIFACT VERIFICATION
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "FINAL ARTIFACT VERIFICATION"
)

print(
    "=" * 72
)


artifact_paths = {
    "MODEL": MODEL_PATH,
    "LABELS": LABEL_PATH,
    "METRICS": METRICS_PATH,
    "CONFUSION_MATRIX": CONFUSION_MATRIX_PATH,
    "TRAINING_HISTORY": TRAINING_HISTORY_PATH,
    "ACCURACY_GRAPH": ACCURACY_GRAPH_PATH,
    "LOSS_GRAPH": LOSS_GRAPH_PATH,
    "DATASET_SUMMARY": DATASET_SUMMARY_PATH,
}


all_artifacts_ok = True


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
        "Exists:"
    )

    print(
        exists
    )


    if exists:

        size = (
            artifact_path
            .stat()
            .st_size
        )


        print(
            "Size:"
        )

        print(
            f"{size:,} bytes"
        )


        if size == 0:

            all_artifacts_ok = False


    else:

        all_artifacts_ok = False


# ============================================================
# SECTION 85
# MODEL RELOAD TEST
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "MODEL RELOAD TEST"
)

print(
    "=" * 72
)


reload_test_model = (
    tf.keras.models.load_model(
        MODEL_PATH
    )
)


print(
    "\nMODEL RELOAD SUCCESSFUL"
)


print(
    "Reloaded input:"
)

print(
    reload_test_model.input
)


print(
    "\nReloaded output:"
)

print(
    reload_test_model.output
)


# ============================================================
# SECTION 86
# SINGLE TEXT INFERENCE TEST
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "SINGLE TEXT INFERENCE TEST"
)

print(
    "=" * 72
)


demo_texts = [

    "Hello team, please review the project update.",

    "Password: DemoPassword123!",

    "API key: sk-test-EXAMPLE123456789",

    "Contact me at employee@example.com",

    "Credit card number: 4111 1111 1111 1111",

    "Bank account number: 123456789012",

]


demo_tensor = (
    tf.constant(
        demo_texts,
        dtype=tf.string
    )
)


demo_probabilities = (
    reload_test_model.predict(
        demo_tensor,
        verbose=0
    )
)


for index, demo_text in enumerate(
    demo_texts
):

    predicted_index = (
        int(
            np.argmax(
                demo_probabilities[
                    index
                ]
            )
        )
    )


    confidence = (
        float(
            np.max(
                demo_probabilities[
                    index
                ]
            )
        )
    )


    predicted_label = (
        class_names[
            predicted_index
        ]
    )


    print(
        "\nInput:"
    )

    print(
        demo_text
    )


    print(
        "Prediction:"
    )

    print(
        predicted_label
    )


    print(
        "Confidence:"
    )

    print(
        f"{confidence * 100:.2f}%"
    )


# ============================================================
# SECTION 87
# FINAL STATUS
# ============================================================

print(
    "\n" + "=" * 72
)

print(
    "PROMPTSHIELD TEXT MODEL V2 FINAL STATUS"
)

print(
    "=" * 72
)


print(
    "\nDataset:"
)

print(
    "CONNECTED"
)


print(
    "\nDataset path:"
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
    "\nTesting samples:"
)

print(
    len(X_test_list)
)


print(
    "\nNormalized train/test overlap:"
)

print(
    len(normalized_overlap)
)


print(
    "\nExact train/test overlap:"
)

print(
    len(exact_overlap)
)


print(
    "\nCompleted epochs:"
)

print(
    completed_epochs
)


print(
    "\nFinal test loss:"
)

print(
    f"{test_loss:.6f}"
)


print(
    "\nFinal test accuracy:"
)

print(
    f"{test_accuracy * 100:.2f}%"
)


print(
    "\nModel:"
)

print(
    MODEL_PATH
)


print(
    "\nModel exists:"
)

print(
    MODEL_PATH.exists()
)


print(
    "\nLabels:"
)

print(
    LABEL_PATH
)


print(
    "\nLabels exist:"
)

print(
    LABEL_PATH.exists()
)


print(
    "\nMetrics:"
)

print(
    METRICS_PATH
)


print(
    "\nMetrics exist:"
)

print(
    METRICS_PATH.exists()
)


print(
    "\nConfusion matrix:"
)

print(
    CONFUSION_MATRIX_PATH
)


print(
    "\nConfusion matrix exists:"
)

print(
    CONFUSION_MATRIX_PATH.exists()
)


print(
    "\nAll artifacts valid:"
)

print(
    all_artifacts_ok
)


if (
    MODEL_PATH.exists()
    and LABEL_PATH.exists()
    and METRICS_PATH.exists()
    and CONFUSION_MATRIX_PATH.exists()
):

    print(
        "\n"
        + "=" * 72
    )

    print(
        "V2 TRAINING COMPLETED SUCCESSFULLY"
    )

    print(
        "V2 MODEL AUTHENTICATED SUCCESSFULLY"
    )

    print(
        "V2 READY FOR FUSION"
    )

    print(
        "=" * 72
    )

else:

    print(
        "\n"
        + "=" * 72
    )

    print(
        "V2 TRAINING FINISHED WITH ARTIFACT ERRORS"
    )

    print(
        "Check the paths printed above."
    )

    print(
        "=" * 72
    )


# ============================================================
# END OF PROGRAM
# ============================================================