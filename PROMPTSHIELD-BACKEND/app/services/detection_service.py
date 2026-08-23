import re


SENSITIVE_PATTERNS = {
   "credential": [
    r"password\s*(?:is|[:=])\s*\S+",
    r"passwd\s*(?:is|[:=])\s*\S+",
    r"pwd\s*(?:is|[:=])\s*\S+",
    r"api[_-]?key\s*(?:is|[:=])\s*\S+",
    r"secret\s*(?:is|[:=])\s*\S+",
    r"token\s*(?:is|[:=])\s*\S+",
],

    "email": [
        r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
    ],

    "credit_card": [
        r"\b(?:\d[ -]*?){13,16}\b"
    ],

    "private_key": [
        r"-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----"
    ]
}


def analyze_text(text: str):

    detections = []

    for data_type, patterns in SENSITIVE_PATTERNS.items():

        for pattern in patterns:

            matches = re.findall(
                pattern,
                text,
                re.IGNORECASE
            )

            if matches:

                detections.append({
                    "data_type": data_type,
                    "matches_found": len(matches)
                })

    detection_count = len(detections)

    if detection_count == 0:

        return {
            "risk_level": "safe",
            "action": "allow",
            "detections": [],
            "safe_summary": "No sensitive data detected."
        }

    elif detection_count == 1:

        return {
            "risk_level": "medium",
            "action": "warn",
            "detections": detections,
            "safe_summary": "Potential sensitive information detected."
        }

    else:

        return {
            "risk_level": "critical",
            "action": "block",
            "detections": detections,
            "safe_summary": "Multiple sensitive data types detected."
        }