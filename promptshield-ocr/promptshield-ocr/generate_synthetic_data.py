from pathlib import Path
import random
import string
import uuid
import pandas as pd


# ==========================================================
# PROMPTSHIELD SYNTHETIC TEXT DATA GENERATOR
# ==========================================================

# Absolute project paths
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
OUTPUT_DIR = DATA_DIR / "synthetic"

# Safety check: synthetic must be a directory
if OUTPUT_DIR.exists() and not OUTPUT_DIR.is_dir():
    raise RuntimeError(
        f"PATH ERROR: '{OUTPUT_DIR}' exists but is not a directory.\n"
        "Delete or rename the conflicting file named 'synthetic'."
    )

# Create required directories
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_FILE = OUTPUT_DIR / "synthetic_text_dataset.csv"

# Number of generated examples per class
SAMPLES_PER_CLASS = 2500

random.seed(42)


# ==========================================================
# HELPER FUNCTIONS
# ==========================================================

def random_digits(length):
    return "".join(random.choices(string.digits, k=length))


def random_letters(length):
    return "".join(random.choices(string.ascii_uppercase, k=length))


def random_alphanumeric(length):
    characters = string.ascii_letters + string.digits
    return "".join(random.choices(characters, k=length))


def random_email():
    names = [
        "john.smith",
        "alice.jones",
        "varsha.k",
        "employee",
        "admin",
        "support",
        "finance",
        "michael.brown",
        "sarah.wilson",
        "developer",
        "security.team",
        "project.manager"
    ]

    domains = [
        "gmail.com",
        "company.com",
        "example.com",
        "bankmail.com",
        "outlook.com",
        "business.org",
        "enterprise.net"
    ]

    return (
        f"{random.choice(names)}"
        f"{random.randint(1, 999)}"
        f"@{random.choice(domains)}"
    )


# ==========================================================
# SAFE TEXT
# ==========================================================

def generate_safe_text():

    templates = [
        "Explain how {topic} works.",
        "Can you help me understand {topic}?",
        "Write a Python program for {topic}.",
        "Generate documentation for {topic}.",
        "Please review the project update for {topic}.",
        "How can I improve the performance of {topic}?",
        "Create a React component for {topic}.",
        "Summarize the following information about {topic}.",
        "Help me debug an error related to {topic}.",
        "What are the best practices for {topic}?",
        "Create a professional email about {topic}.",
        "Explain {topic} in simple terms.",
        "Write unit tests for {topic}.",
        "Generate a SQL query related to {topic}.",
        "Give me an example implementation of {topic}.",
        "The team has completed work on {topic}.",
        "Schedule a meeting to discuss {topic}.",
        "Please update the documentation for {topic}.",
        "Create a project plan for {topic}.",
        "Suggest improvements for {topic}."
    ]

    topics = [
        "machine learning",
        "Python programming",
        "React development",
        "database design",
        "cybersecurity",
        "neural networks",
        "cloud computing",
        "API development",
        "software testing",
        "Docker deployment",
        "Java programming",
        "data analysis",
        "network security",
        "Git version control",
        "web application development"
    ]

    return random.choice(templates).format(
        topic=random.choice(topics)
    )


# ==========================================================
# API KEY
# ==========================================================

def generate_api_key():

    prefixes = [
        "sk",
        "sk-test",
        "AIza",
        "ghp",
        "xoxb",
        "pk_live",
        "pk_test"
    ]

    prefix = random.choice(prefixes)

    key = "".join(
        random.choices(
            string.ascii_letters
            + string.digits
            + "_-",
            k=random.randint(25, 45)
        )
    )

    templates = [
        "My API key is {key}",
        "API key: {key}",
        "Use this API key {key}",
        "Here is the secret API credential {key}",
        "Please configure the application with key {key}"
    ]

    return random.choice(templates).format(
        key=f"{prefix}-{key}"
    )


# ==========================================================
# PASSWORD
# ==========================================================

def generate_password():

    password = (
        random_letters(3)
        + random_digits(4)
        + random.choice(["@", "#", "$", "!"])
        + random_letters(3).lower()
    )

    templates = [
        "Password: {password}",
        "My account password is {password}",
        "Use password {password} to log in",
        "Login credential password: {password}",
        "The secret password is {password}"
    ]

    return random.choice(templates).format(
        password=password
    )


# ==========================================================
# CREDIT CARD
# ==========================================================

def generate_credit_card():

    card = (
        random_digits(4)
        + " "
        + random_digits(4)
        + " "
        + random_digits(4)
        + " "
        + random_digits(4)
    )

    templates = [
        "Credit card number: {card}",
        "My card number is {card}",
        "Please process payment using card {card}",
        "Payment card details {card}",
        "Card information: {card}"
    ]

    return random.choice(templates).format(
        card=card
    )


# ==========================================================
# BANK ACCOUNT
# ==========================================================

def generate_bank_account():

    account = random_digits(
        random.choice([10, 11, 12, 14, 16])
    )

    templates = [
        "Bank account number: {account}",
        "My account number is {account}",
        "Transfer money to bank account {account}",
        "Bank details account {account}",
        "Use this account for payment {account}"
    ]

    return random.choice(templates).format(
        account=account
    )


# ==========================================================
# EMAIL
# ==========================================================

def generate_email_data():

    email = random_email()

    templates = [
        "Employee email address: {email}",
        "My email is {email}",
        "Contact me at {email}",
        "Send the report to {email}",
        "User email information: {email}"
    ]

    return random.choice(templates).format(
        email=email
    )


# ==========================================================
# PHONE NUMBER
# ==========================================================

def generate_phone():

    phone = random.choice([
        f"+91 {random_digits(10)}",
        f"+1 {random_digits(10)}",
        f"+44 {random_digits(10)}",
        random_digits(10)
    ])

    templates = [
        "Phone number: {phone}",
        "My mobile number is {phone}",
        "Contact number {phone}",
        "Call me at {phone}",
        "User phone information: {phone}"
    ]

    return random.choice(templates).format(
        phone=phone
    )


# ==========================================================
# SECRET TOKEN
# ==========================================================

def generate_secret_token():

    token = uuid.uuid4().hex + random_alphanumeric(20)

    templates = [
        "Secret token: {token}",
        "Authentication token {token}",
        "Use this access token {token}",
        "Private token is {token}",
        "Bearer credential {token}"
    ]

    return random.choice(templates).format(
        token=token
    )


# ==========================================================
# AWS ACCESS KEY
# ==========================================================

def generate_aws_key():

    key = (
        "AKIA"
        + "".join(
            random.choices(
                string.ascii_uppercase
                + string.digits,
                k=16
            )
        )
    )

    templates = [
        "AWS Access Key: {key}",
        "My AWS key is {key}",
        "Cloud credential {key}",
        "AWS authentication key {key}",
        "Use AWS access credential {key}"
    ]

    return random.choice(templates).format(
        key=key
    )


# ==========================================================
# PERSONAL ID
# ==========================================================

def generate_personal_id():

    personal_id = (
        f"{random_digits(3)}-"
        f"{random_digits(2)}-"
        f"{random_digits(4)}"
    )

    templates = [
        "Personal identification number: {personal_id}",
        "My identification number is {personal_id}",
        "Government ID: {personal_id}",
        "Personal ID details {personal_id}",
        "Identity number {personal_id}"
    ]

    return random.choice(templates).format(
        personal_id=personal_id
    )


# ==========================================================
# GENERATORS
# ==========================================================

GENERATORS = {
    "SAFE": generate_safe_text,
    "API_KEY": generate_api_key,
    "PASSWORD": generate_password,
    "CREDIT_CARD": generate_credit_card,
    "BANK_ACCOUNT": generate_bank_account,
    "EMAIL": generate_email_data,
    "PHONE": generate_phone,
    "SECRET_TOKEN": generate_secret_token,
    "AWS_KEY": generate_aws_key,
    "PERSONAL_ID": generate_personal_id
}


# ==========================================================
# DATASET GENERATION
# ==========================================================

def generate_dataset():

    data = []

    print("=" * 65)
    print("PROMPTSHIELD SYNTHETIC TEXT DATA GENERATOR")
    print("=" * 65)

    print(f"Project directory: {BASE_DIR}")
    print(f"Output directory : {OUTPUT_DIR}")
    print(f"Samples/class    : {SAMPLES_PER_CLASS}")
    print("=" * 65)

    for label, generator in GENERATORS.items():

        print(f"Generating {SAMPLES_PER_CLASS} samples for {label}...")

        for _ in range(SAMPLES_PER_CLASS):

            text = generator()

            data.append({
                "text": text,
                "label": label
            })

    random.shuffle(data)

    df = pd.DataFrame(data)

    df.to_csv(
        OUTPUT_FILE,
        index=False
    )

    print("\n" + "=" * 65)
    print("SYNTHETIC DATASET GENERATED SUCCESSFULLY")
    print("=" * 65)

    print(f"Total samples: {len(df)}")

    print("\nClass distribution:")
    print(df["label"].value_counts())

    print(f"\nSaved to:\n{OUTPUT_FILE}")

    print("\nSample data:")
    print(df.head(10))

    return df


# ==========================================================
# MAIN
# ==========================================================

if __name__ == "__main__":
    generate_dataset()