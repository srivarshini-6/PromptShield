from sensitive_detector import detect_sensitive_information


test_text = """
Employee Name: Priya Sharma

Email: priya.sharma@company-example.com

Phone: +91 9876543210

Credit Card: 4111 1111 1111 1111

PAN: ABCDE1234F

Password: DemoPassword_2026!

API Key: sk_test_PROMPTSHIELD_8X92KLM45
"""


results = detect_sensitive_information(test_text)


print("\nSENSITIVE INFORMATION DETECTED")
print("=" * 60)


for item in results:

    print(f"Type: {item['type']}")
    print(f"Value: {item['value']}")
    print(f"Severity: {item['severity']}")
    print("-" * 40)