from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum

class MovementType(str, Enum):
    IN = "in"
    OUT = "out"
    TRANSFER = "transfer"
    ADJUSTMENT = "adjustment"

class MovementStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class StockMovementBase(BaseModel):
    product_id: str
    movement_type: MovementType
    quantity: int
    unit_price: Optional[float] = None
    location_from_id: Optional[str] = None
    location_to_id: Optional[str] = None
    reason: Optional[str] = None
    reference: Optional[str] = None

class StockMovementCreate(StockMovementBase):
    pass

class StockMovement(StockMovementBase):
    id: str
    status: MovementStatus
    created_by: str
    approved_by: Optional[str] = None
    created_at: str
    approved_at: Optional[str] = None

    class Config:
        from_attributes = True

class ApprovalRequest(BaseModel):
    movement_id: str
    action: str  # "approve" or "reject"
    comment: Optional[str] = None
