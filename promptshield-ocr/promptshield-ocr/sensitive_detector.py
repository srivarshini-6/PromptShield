import re


# ============================================================
# SENSITIVE DATA DETECTION PATTERNS
# ============================================================

SENSITIVE_PATTERNS = {

    "email": {
        "pattern": r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b",
        "severity": "MEDIUM"
    },

    "phone": {
        "pattern": r"\b(?:\+91[\s-]?)?[6-9]\d{9}\b",
        "severity": "MEDIUM"
    },

    "credit_card": {
        "pattern": r"\b(?:\d[ -]*?){13,16}\b",
        "severity": "CRITICAL"
    },

    "pan": {
        "pattern": r"\b[A-Z]{5}[0-9]{4}[A-Z]\b",
        "severity": "HIGH"
    },

    "api_key": {
        "pattern": r"\b(?:sk|pk|api)[_-]?[A-Za-z0-9_-]{8,}\b",
        "severity": "CRITICAL"
    },

    "password": {
        "pattern": r"(?i)\bpassword\s*[:=]\s*\S+",
        "severity": "CRITICAL"
    },

    "bank_account": {
        "pattern": r"\b\d{9,18}\b",
        "severity": "HIGH"
    }
}


# ============================================================
# DETECTION FUNCTION
# ============================================================

def detect_sensitive_information(text):

    detected_items = []

    if not text:
        return detected_items


    for data_type, config in SENSITIVE_PATTERNS.items():

        matches = re.findall(
            config["pattern"],
            text
        )


        for match in matches:

            if isinstance(match, tuple):
                match = "".join(match)


            detected_items.append({

                "type": data_type,

                "value": match,

                "severity": config["severity"]
            })


    return detected_items