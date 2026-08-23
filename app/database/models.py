from sqlalchemy import Column, Integer, String, DateTime, JSON
from sqlalchemy.sql import func

from app.database.database import Base


class SecurityEvent(Base):
    __tablename__ = "security_events"

    id = Column(Integer, primary_key=True, index=True)

    # What kind of sensitive data was detected
    data_type = Column(String, nullable=False)
    # Examples: credential, personal_data, source_code, confidential_info

    # What action PromptShield took
    action = Column(String, nullable=False)
    # Examples: blocked, masked, allowed, monitored

    # Risk level of the request
    risk_level = Column(String, nullable=False)
    # Examples: low, medium, high, critical

    # Website/domain where the user tried to send the data
    destination_domain = Column(String, nullable=False)

    # Whether the domain is trusted or untrusted
    destination_type = Column(String, default="unknown")

    # Number of sensitive items detected
    detection_count = Column(Integer, default=1)

    # Privacy-safe information only, NEVER store original sensitive data
    safe_summary = Column(String, nullable=True)

    # Additional privacy-safe metadata
    event_metadata = Column(JSON, nullable=True)

    # Time when the event happened
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )