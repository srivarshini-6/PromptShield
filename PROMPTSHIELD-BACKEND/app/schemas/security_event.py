from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime


class SecurityEventCreate(BaseModel):
    data_type: str = Field(
        ...,
        examples=["credential"]
    )

    action: str = Field(
        ...,
        examples=["blocked"]
    )

    risk_level: str = Field(
        ...,
        examples=["critical"]
    )

    destination_domain: str = Field(
        ...,
        examples=["chat.openai.com"]
    )

    destination_type: str = Field(
        default="unknown",
        examples=["trusted"]
    )

    detection_count: int = 1

    safe_summary: Optional[str] = None

    event_metadata: Optional[Dict[str, Any]] = None


class SecurityEventResponse(BaseModel):
    id: int
    data_type: str
    action: str
    risk_level: str
    destination_domain: str
    destination_type: str
    detection_count: int
    safe_summary: Optional[str] = None
    event_metadata: Optional[Dict[str, Any]] = None
    created_at: datetime

    class Config:
        from_attributes = True