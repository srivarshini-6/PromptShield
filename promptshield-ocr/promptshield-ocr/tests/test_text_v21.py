from text_classifier_v2 import classify_text


samples = [

    "Please review the project documentation.",

    "Password: DemoPassword123!",

    "API key: sk-test-PROMPTSHIELD-123456789",

    "Employee email: employee@example.com",

    "Credit card number: 4111 1111 1111 1111",

    "Bank account number: 123456789012",

    """
    Production configuration:
    API key: sk-test-DEMO123456
    Password: DemoPassword123!
    """
]


for text in samples:

    result = classify_text(
        text
    )

    print(
        "\n"
        + "=" * 70
    )

    print(
        "INPUT:"
    )

    print(
        text
    )

    print(
        "\nPREDICTION:"
    )

    print(
        result["type"]
    )

    print(
        "CONFIDENCE:"
    )

    print(
        result[
            "confidence_percent"
        ],
        "%"
    )

    print(
        "\nTOP 5:"
    )

    for item in (
        result[
            "top_predictions"
        ]
    ):

        print(
            item
        )