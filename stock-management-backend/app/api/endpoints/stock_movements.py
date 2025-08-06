from fastapi import APIRouter, HTTPException, Depends
from typing import List
from ...core.security import verify_token, require_role
from ...core.database import stock_movements_db, products_db, create_audit_log
from ...schemas.stock import StockMovement, StockMovementCreate, ApprovalRequest, MovementStatus
import uuid
from datetime import datetime

router = APIRouter()

@router.get("/movements", response_model=List[StockMovement])
async def get_stock_movements(current_user = Depends(verify_token)):
    return stock_movements_db

@router.get("/movements/pending", response_model=List[StockMovement])
async def get_pending_movements(current_user = Depends(require_role(["admin", "manager"]))):
    return [m for m in stock_movements_db if m["status"] == "pending"]

@router.post("/movements", response_model=StockMovement)
async def create_stock_movement(movement: StockMovementCreate, current_user = Depends(verify_token)):
    product = next((p for p in products_db if p["id"] == movement.product_id), None)
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    if movement.movement_type == "out" and product["quantity"] < movement.quantity:
        raise HTTPException(status_code=400, detail="Stock insuffisant")
    
    needs_approval = (
        movement.movement_type in ["out", "transfer"] and 
        movement.quantity > 10  # Seuil d'approbation
    ) or current_user["role"] == "operator"
    
    new_movement = {
        "id": str(uuid.uuid4()),
        "product_id": movement.product_id,
        "movement_type": movement.movement_type,
        "quantity": movement.quantity,
        "unit_price": movement.unit_price,
        "location_from_id": movement.location_from_id,
        "location_to_id": movement.location_to_id,
        "reason": movement.reason,
        "reference": movement.reference,
        "status": "pending" if needs_approval else "approved",
        "created_by": current_user["id"],
        "approved_by": None if needs_approval else current_user["id"],
        "created_at": datetime.utcnow().isoformat(),
        "approved_at": None if needs_approval else datetime.utcnow().isoformat()
    }
    
    stock_movements_db.append(new_movement)
    
    if not needs_approval:
        apply_stock_movement(new_movement)
    
    create_audit_log("MOVEMENT_CREATED", "stock_movement", new_movement["id"], current_user["id"], 
                    {"product_id": movement.product_id, "type": movement.movement_type, "quantity": movement.quantity})
    
    return new_movement

@router.post("/movements/{movement_id}/approve")
async def approve_movement(movement_id: str, approval: ApprovalRequest, current_user = Depends(require_role(["admin", "manager"]))):
    movement = next((m for m in stock_movements_db if m["id"] == movement_id), None)
    if not movement:
        raise HTTPException(status_code=404, detail="Mouvement non trouvé")
    
    if movement["status"] != "pending":
        raise HTTPException(status_code=400, detail="Mouvement déjà traité")
    
    if approval.action == "approve":
        movement["status"] = "approved"
        movement["approved_by"] = current_user["id"]
        movement["approved_at"] = datetime.utcnow().isoformat()
        apply_stock_movement(movement)
        
        create_audit_log("MOVEMENT_APPROVED", "stock_movement", movement_id, current_user["id"], 
                        {"comment": approval.comment})
    elif approval.action == "reject":
        movement["status"] = "rejected"
        movement["approved_by"] = current_user["id"]
        movement["approved_at"] = datetime.utcnow().isoformat()
        
        create_audit_log("MOVEMENT_REJECTED", "stock_movement", movement_id, current_user["id"], 
                        {"comment": approval.comment})
    
    return movement

def apply_stock_movement(movement):
    """Applique un mouvement de stock au produit"""
    product = next((p for p in products_db if p["id"] == movement["product_id"]), None)
    if not product:
        return
    
    if movement["movement_type"] == "in":
        product["quantity"] += movement["quantity"]
    elif movement["movement_type"] == "out":
        product["quantity"] -= movement["quantity"]
    elif movement["movement_type"] == "adjustment":
        product["quantity"] = movement["quantity"]
    
    if product["quantity"] < 0:
        product["quantity"] = 0

@router.get("/inventory/summary")
async def get_inventory_summary(current_user = Depends(verify_token)):
    total_products = len(products_db)
    total_value = sum(p["quantity"] * p["unit_price"] for p in products_db)
    low_stock_count = len([p for p in products_db if p["quantity"] <= p["min_quantity"]])
    pending_movements = len([m for m in stock_movements_db if m["status"] == "pending"])
    
    return {
        "total_products": total_products,
        "total_value": total_value,
        "low_stock_count": low_stock_count,
        "pending_movements": pending_movements
    }
