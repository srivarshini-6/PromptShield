from pathlib import Path
import pandas as pd
import random
import shutil

# ==========================================================
# PROMPTSHIELD HYBRID DATASET PREPARATION
# Automatically finds synthetic and downloaded real datasets
# ==========================================================

BASE_DIR = Path(__file__).resolve().parent

DATA_DIR = BASE_DIR / "data"
SYNTHETIC_DIR = DATA_DIR / "synthetic"
RAW_DIR = DATA_DIR / "raw"
PROCESSED_DIR = DATA_DIR / "processed"

PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_FILE = PROCESSED_DIR / "hybrid_text_dataset.csv"


# ==========================================================
# 1. FIND SYNTHETIC DATASET
# ==========================================================

def find_synthetic_dataset():

    csv_files = list(SYNTHETIC_DIR.rglob("*.csv"))

    if not csv_files:
        raise FileNotFoundError(
            f"No synthetic CSV file found inside:\n{SYNTHETIC_DIR}"
        )

    print("\n" + "=" * 70)
    print("SYNTHETIC DATASET FOUND")
    print("=" * 70)

    for file in csv_files:
        print(file)

    return csv_files[0]


# ==========================================================
# 2. FIND ALL REAL DATASET FILES RECURSIVELY
# ==========================================================

def find_real_dataset_files():

    supported_extensions = {
        ".csv",
        ".txt",
        ".json",
        ".jsonl"
    }

    all_files = []

    if not RAW_DIR.exists():
        raise FileNotFoundError(
            f"Raw data folder does not exist:\n{RAW_DIR}"
        )

    for file in RAW_DIR.rglob("*"):

        if file.is_file() and file.suffix.lower() in supported_extensions:
            all_files.append(file)

    print("\n" + "=" * 70)
    print("REAL DATASET FILE SEARCH")
    print("=" * 70)

    if not all_files:
        print("No supported dataset files found.")
        print(f"Searched recursively inside:\n{RAW_DIR}")
    else:
        print(f"Found {len(all_files)} usable file(s):")

        for file in all_files:
            print(f" - {file}")

    return all_files


# ==========================================================
# 3. IDENTIFY TEXT COLUMN
# ==========================================================

def find_text_column(df):

    possible_text_columns = [
        "text",
        "message",
        "content",
        "body",
        "email",
        "email_text",
        "sms",
        "subject",
        "url",
        "sentence",
        "comment"
    ]

    columns_lower = {
        column.lower(): column
        for column in df.columns
    }

    for possible_column in possible_text_columns:

        if possible_column in columns_lower:
            return columns_lower[possible_column]

    return None


# ==========================================================
# 4. IDENTIFY LABEL COLUMN
# ==========================================================

def find_label_column(df):

    possible_label_columns = [
        "label",
        "class",
        "category",
        "target",
        "type",
        "is_phishing",
        "phishing",
        "spam",
        "result"
    ]

    columns_lower = {
        column.lower(): column
        for column in df.columns
    }

    for possible_column in possible_label_columns:

        if possible_column in columns_lower:
            return columns_lower[possible_column]

    return None


# ==========================================================
# 5. LOAD A CSV DATASET
# ==========================================================

def load_csv_dataset(file):

    try:

        df = pd.read_csv(
            file,
            encoding="utf-8",
            on_bad_lines="skip"
        )

    except UnicodeDecodeError:

        try:

            df = pd.read_csv(
                file,
                encoding="latin-1",
                on_bad_lines="skip"
            )

        except Exception as error:

            print(f"Could not read CSV: {file}")
            print(error)

            return None

    except Exception as error:

        print(f"Could not read CSV: {file}")
        print(error)

        return None

    print("\nLoaded CSV:")
    print(file)

    print("Columns:")
    print(list(df.columns))

    return df


# ==========================================================
# 6. LOAD TEXT FILE
# ==========================================================

def load_text_dataset(file):

    try:

        with open(
            file,
            "r",
            encoding="utf-8",
            errors="ignore"
        ) as f:

            lines = f.readlines()

        lines = [
            line.strip()
            for line in lines
            if line.strip()
        ]

        df = pd.DataFrame({
            "text": lines
        })

        print(f"\nLoaded TXT file: {file}")
        print(f"Rows: {len(df)}")

        return df

    except Exception as error:

        print(f"Could not read TXT file: {file}")
        print(error)

        return None


# ==========================================================
# 7. CONVERT REAL DATA TO PROMPTSHIELD FORMAT
# ==========================================================

def convert_real_dataset(df, source_file):

    text_column = find_text_column(df)
    label_column = find_label_column(df)

    print("\nProcessing:")
    print(source_file)

    print("Detected text column:", text_column)
    print("Detected label column:", label_column)

    if text_column is None:

        print("Skipping file because no text column was detected.")

        return None

    result = pd.DataFrame()

    result["text"] = df[text_column].astype(str)

    # ------------------------------------------------------
    # If a label column exists, preserve information
    # ------------------------------------------------------

    if label_column is not None:

        labels = df[label_column].astype(str).str.lower()

        phishing_words = [
            "phishing",
            "malicious",
            "fraud",
            "spam",
            "unsafe",
            "1",
            "true",
            "yes",
            "bad"
        ]

        def convert_label(value):

            value = str(value).lower().strip()

            if any(
                word in value
                for word in phishing_words
            ):
                return "PHISHING"

            return "SAFE"

        result["label"] = labels.apply(convert_label)

    else:

        # Files from the phishing dataset are assumed to contain
        # phishing examples if no label column is available.

        result["label"] = "PHISHING"

    result = result.dropna()

    result["text"] = result["text"].str.strip()

    result = result[
        result["text"].str.len() > 2
    ]

    result = result.drop_duplicates()

    print(f"Usable rows from file: {len(result)}")

    return result


# ==========================================================
# 8. LOAD SYNTHETIC DATA
# ==========================================================

print("\n" + "=" * 70)
print("PROMPTSHIELD HYBRID DATASET BUILDER")
print("=" * 70)

synthetic_file = find_synthetic_dataset()

synthetic_df = pd.read_csv(synthetic_file)

print("\nSynthetic dataset loaded successfully.")
print("Synthetic rows:", len(synthetic_df))
print("Synthetic columns:", list(synthetic_df.columns))

if "text" not in synthetic_df.columns or "label" not in synthetic_df.columns:

    raise ValueError(
        "Synthetic dataset must contain 'text' and 'label' columns."
    )

synthetic_df = synthetic_df[
    ["text", "label"]
].copy()

synthetic_df["text"] = synthetic_df["text"].astype(str)
synthetic_df["label"] = synthetic_df["label"].astype(str)


# ==========================================================
# 9. LOAD REAL DATA
# ==========================================================

real_files = find_real_dataset_files()

real_datasets = []

for file in real_files:

    extension = file.suffix.lower()

    df = None

    if extension == ".csv":
        df = load_csv_dataset(file)

    elif extension == ".txt":
        df = load_text_dataset(file)

    elif extension in [".json", ".jsonl"]:

        try:

            if extension == ".jsonl":
                df = pd.read_json(
                    file,
                    lines=True
                )
            else:
                df = pd.read_json(file)

            print(f"\nLoaded JSON: {file}")
            print("Columns:", list(df.columns))

        except Exception as error:

            print(f"Could not read JSON: {file}")
            print(error)

            continue

    if df is None:
        continue

    converted_df = convert_real_dataset(
        df,
        file
    )

    if converted_df is not None and not converted_df.empty:

        real_datasets.append(converted_df)


# ==========================================================
# 10. COMBINE ALL DATASETS
# ==========================================================

if not real_datasets:

    print("\nWARNING!")
    print("No usable real dataset was found.")
    print("Creating dataset using synthetic data only.")

    hybrid_df = synthetic_df.copy()

else:

    real_df = pd.concat(
        real_datasets,
        ignore_index=True
    )

    print("\n" + "=" * 70)
    print("REAL DATA SUMMARY")
    print("=" * 70)

    print("Real dataset rows:", len(real_df))

    print("\nReal label distribution:")
    print(real_df["label"].value_counts())

    hybrid_df = pd.concat(
        [
            synthetic_df,
            real_df
        ],
        ignore_index=True
    )


# ==========================================================
# 11. CLEAN FINAL DATASET
# ==========================================================

hybrid_df = hybrid_df.dropna()

hybrid_df["text"] = hybrid_df["text"].astype(str).str.strip()

hybrid_df["label"] = hybrid_df["label"].astype(str).str.strip()

hybrid_df = hybrid_df[
    hybrid_df["text"].str.len() > 2
]

hybrid_df = hybrid_df.drop_duplicates(
    subset=["text"]
)

hybrid_df = hybrid_df.sample(
    frac=1,
    random_state=42
).reset_index(drop=True)


# ==========================================================
# 12. SAVE HYBRID DATASET
# ==========================================================

hybrid_df.to_csv(
    OUTPUT_FILE,
    index=False
)


# ==========================================================
# 13. FINAL REPORT
# ==========================================================

print("\n" + "=" * 70)
print("HYBRID DATASET CREATED SUCCESSFULLY")
print("=" * 70)

print("Output file:")
print(OUTPUT_FILE)

print("\nTotal samples:")
print(len(hybrid_df))

print("\nClass distribution:")
print(
    hybrid_df["label"].value_counts()
)

print("\nSample data:")
print(
    hybrid_df.head(10)
)

print("\n" + "=" * 70)
print("READY FOR TEXT MODEL TRAINING")
print("=" * 70)