from text_classifier import analyze_text


TEST_CASES = [

    "Explain how neural networks work.",

    "My API key is AIzaSyDUMMY1234567890_TestKeyOnly_ABC",

    "My password is TestPassword123!",

    "Credit card number is 4111 1111 1111 1111",

    "Please contact me at user123@example.com",

    "My phone number is +91 9876543210",

    "My bank account number is 123456789012",

    "Write a Python program to sort a list.",

    "AWS Access Key: AKIAABCDEFGHIJKLMNOP",

    "My personal identification number is 123-45-6789"
]


print("=" * 70)
print("PROMPTSHIELD TEXT MODEL TEST")
print("=" * 70)


for index, text in enumerate(
    TEST_CASES,
    start=1
):

    result = analyze_text(text)

    print(f"\nTEST {index}")

    print(f"Input: {text}")

    print(
        f"Prediction: "
        f"{result['label']}"
    )

    print(
        f"Confidence: "
        f"{result['confidence'] * 100:.2f}%"
    )

    print(
        f"Risk: "
        f"{result['risk_level']}"
    )

    print(
        f"Sensitive: "
        f"{result['sensitive']}"
    )