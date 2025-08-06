from fastapi import APIRouter, Depends
from typing import List, Dict, Any
from ...core.security import verify_token
from ...core.database import products_db, stock_movements_db, audit_logs_db
from datetime import datetime, timedelta
from collections import defaultdict

router = APIRouter()

@router.get("/dashboard")
async def get_dashboard_data(current_user = Depends(verify_token)):
    total_products = len(products_db)
    total_value = sum(p["quantity"] * p["unit_price"] for p in products_db)
    low_stock_products = [p for p in products_db if p["quantity"] <= p["min_quantity"]]
    pending_movements = [m for m in stock_movements_db if m["status"] == "pending"]
    
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    recent_movements = [
        m for m in stock_movements_db 
        if datetime.fromisoformat(m["created_at"]) >= seven_days_ago
    ]
    
    movements_by_type = defaultdict(int)
    for movement in recent_movements:
        movements_by_type[movement["movement_type"]] += 1
    
    product_movements = defaultdict(int)
    for movement in recent_movements:
        product_movements[movement["product_id"]] += movement["quantity"]
    
    top_products = []
    for product_id, total_quantity in sorted(product_movements.items(), key=lambda x: x[1], reverse=True)[:5]:
        product = next((p for p in products_db if p["id"] == product_id), None)
        if product:
            top_products.append({
                "product": product,
                "total_quantity": total_quantity
            })
    
    return {
        "summary": {
            "total_products": total_products,
            "total_value": round(total_value, 2),
            "low_stock_count": len(low_stock_products),
            "pending_movements_count": len(pending_movements)
        },
        "low_stock_products": low_stock_products,
        "pending_movements": pending_movements,
        "movements_by_type": dict(movements_by_type),
        "top_products": top_products,
        "recent_movements": recent_movements[-10:]  # 10 derniers mouvements
    }

@router.get("/stock-levels")
async def get_stock_levels_report(current_user = Depends(verify_token)):
    stock_levels = []
    for product in products_db:
        status = "normal"
        if product["quantity"] == 0:
            status = "out_of_stock"
        elif product["quantity"] <= product["min_quantity"]:
            status = "low_stock"
        elif product["quantity"] > product["min_quantity"] * 3:
            status = "overstock"
        
        stock_levels.append({
            "product": product,
            "status": status,
            "days_of_stock": calculate_days_of_stock(product)
        })
    
    return stock_levels

@router.get("/movement-history")
async def get_movement_history(days: int = 30, current_user = Depends(verify_token)):
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    movements = [
        m for m in stock_movements_db 
        if datetime.fromisoformat(m["created_at"]) >= cutoff_date
    ]
    
    enriched_movements = []
    for movement in movements:
        product = next((p for p in products_db if p["id"] == movement["product_id"]), None)
        enriched_movement = movement.copy()
        enriched_movement["product"] = product
        enriched_movements.append(enriched_movement)
    
    return enriched_movements

@router.get("/valuation")
async def get_inventory_valuation(current_user = Depends(verify_token)):
    valuation_by_category = defaultdict(lambda: {"quantity": 0, "value": 0})
    valuation_by_location = defaultdict(lambda: {"quantity": 0, "value": 0})
    
    for product in products_db:
        value = product["quantity"] * product["unit_price"]
        
        valuation_by_category[product["category_id"]]["quantity"] += product["quantity"]
        valuation_by_category[product["category_id"]]["value"] += value
        
        valuation_by_location[product["location_id"]]["quantity"] += product["quantity"]
        valuation_by_location[product["location_id"]]["value"] += value
    
    total_value = sum(p["quantity"] * p["unit_price"] for p in products_db)
    
    return {
        "total_value": round(total_value, 2),
        "by_category": dict(valuation_by_category),
        "by_location": dict(valuation_by_location)
    }

def calculate_days_of_stock(product):
    """Calcule le nombre de jours de stock restant basé sur la consommation moyenne"""
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    
    out_movements = [
        m for m in stock_movements_db 
        if (m["product_id"] == product["id"] and 
            m["movement_type"] == "out" and 
            datetime.fromisoformat(m["created_at"]) >= thirty_days_ago)
    ]
    
    if not out_movements:
        return None  # Pas de données de consommation
    
    total_consumed = sum(m["quantity"] for m in out_movements)
    daily_consumption = total_consumed / 30
    
    if daily_consumption == 0:
        return None
    
    return round(product["quantity"] / daily_consumption, 1)
