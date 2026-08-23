# ============================================================
# SEVERITY WEIGHTS
# ============================================================

SEVERITY_SCORES = {

    "LOW": 10,

    "MEDIUM": 25,

    "HIGH": 50,

    "CRITICAL": 100
}


# ============================================================
# RISK SCORE CALCULATION
# ============================================================

def calculate_risk(detected_items):

    total_score = 0


    for item in detected_items:

        severity = item.get(
            "severity",
            "LOW"
        )

        total_score += SEVERITY_SCORES.get(
            severity,
            10
        )


    # Cap score at 100
    total_score = min(
        total_score,
        100
    )


    # Determine risk level
    if total_score >= 80:

        risk_level = "CRITICAL"

    elif total_score >= 60:

        risk_level = "HIGH"

    elif total_score >= 30:

        risk_level = "MEDIUM"

    else:

        risk_level = "LOW"


    return {

        "risk_score": total_score,

        "risk_level": risk_level
    }