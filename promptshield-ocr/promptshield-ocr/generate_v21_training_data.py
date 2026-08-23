from pathlib import Path
import random
import string
import pandas as pd


BASE_DIR = Path(__file__).resolve().parent

OUTPUT_DIR = (
    BASE_DIR
    / "data"
    / "synthetic"
)

OUTPUT_DIR.mkdir(
    parents=True,
    exist_ok=True
)

OUTPUT_FILE = (
    OUTPUT_DIR
    / "synthetic_v21_text_dataset.csv"
)


random.seed(42)


def digits(n):
    return "".join(
        random.choices(
            string.digits,
            k=n
        )
    )


def token(n=32):
    return "".join(
        random.choices(
            string.ascii_letters
            + string.digits
            + "_-",
            k=n
        )
    )


def email():
    return (
        random.choice([
            "employee",
            "admin",
            "finance",
            "support",
            "developer"
        ])
        + str(random.randint(1, 999))
        + "@company-example.com"
    )


def password():
    return (
        random.choice([
            "Demo",
            "Test",
            "Company",
            "Admin"
        ])
        + str(random.randint(100, 9999))
        + random.choice([
            "!",
            "@",
            "#",
            "$"
        ])
    )


def api_key():
    return (
        "sk-test-"
        + token(
            random.randint(
                25,
                40
            )
        )
    )


def bank_account():
    return digits(
        random.choice([
            10,
            11,
            12,
            14
        ])
    )


def credit_card():
    return (
        f"{digits(4)} "
        f"{digits(4)} "
        f"{digits(4)} "
        f"{digits(4)}"
    )


# ============================================================
# CLEAN EXAMPLES
# ============================================================

safe_templates = [
    "Please review the project documentation.",
    "The meeting is scheduled for tomorrow.",
    "The deployment completed successfully.",
    "Please submit the report before Friday.",
    "The application update is ready.",
    "The maintenance window starts tonight.",
    "Thank you for completing the task.",
    "The new software version is available.",
]


def safe_text():
    return random.choice(
        safe_templates
    )


# ============================================================
# REALISTIC SINGLE-SENSITIVE EXAMPLES
# ============================================================

def api_text():
    return random.choice([
        f"API key: {api_key()}",
        f"Use this API key {api_key()} for testing.",
        f"The development token is {api_key()}",
        f"Please configure the service with {api_key()}",
    ])


def password_text():
    return random.choice([
        f"Password: {password()}",
        f"My account password is {password()}",
        f"Temporary password is {password()}",
        f"Use this password during testing: {password()}",
    ])


def bank_text():
    return random.choice([
        f"Bank account: {bank_account()}",
        f"Account number is {bank_account()}",
        f"Transfer funds to account {bank_account()}",
    ])


def card_text():
    return random.choice([
        f"Credit card: {credit_card()}",
        f"Payment card number {credit_card()}",
        f"Card information: {credit_card()}",
    ])


def email_text():
    return random.choice([
        f"Employee email: {email()}",
        f"Contact the employee at {email()}",
        f"Send the report to {email()}",
    ])


# ============================================================
# REALISTIC MIXED-SENSITIVE EXAMPLES
# ============================================================

def mixed_text():

    choices = random.sample(
        [
            f"API key: {api_key()}",
            f"Password: {password()}",
            f"Bank account: {bank_account()}",
            f"Credit card: {credit_card()}",
            f"Email: {email()}",
        ],
        k=3
    )

    body = (
        "Production testing details:\n"
        + "\n".join(
            choices
        )
        + "\nPlease keep this confidential."
    )

    return body


# ============================================================
# DATA GENERATION
# ============================================================

rows = []


# Keep SAFE intentionally substantial
for _ in range(5000):

    rows.append({
        "text": safe_text(),
        "label": "SAFE"
    })


generators = {

    "API_KEY":
        api_text,

    "PASSWORD":
        password_text,

    "BANK_ACCOUNT":
        bank_text,

    "CREDIT_CARD":
        card_text,

    "EMAIL":
        email_text,
}


for label, generator in generators.items():

    for _ in range(3500):

        rows.append({
            "text": generator(),
            "label": label
        })


# ============================================================
# MIXED DATA
# ============================================================

for _ in range(5000):

    rows.append({
        "text": mixed_text(),
        "label": "MIXED_SENSITIVE"
    })


random.shuffle(
    rows
)


df = pd.DataFrame(
    rows
)


df.to_csv(
    OUTPUT_FILE,
    index=False
)


print(
    "=" * 70
)

print(
    "PROMPTSHIELD V2.1 DATASET GENERATED"
)

print(
    "=" * 70
)

print(
    "\nTotal samples:",
    len(df)
)

print(
    "\nClasses:"
)

print(
    df["label"].value_counts()
)

print(
    "\nSaved to:"
)

print(
    OUTPUT_FILE
)