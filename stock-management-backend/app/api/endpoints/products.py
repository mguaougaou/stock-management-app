from fastapi import APIRouter, HTTPException, Depends
from typing import List
from ...core.security import verify_token, require_role
from ...core.database import products_db, categories_db, locations_db, create_audit_log
from ...schemas.product import Product, ProductCreate, ProductUpdate, Category, Location
import uuid
from datetime import datetime

router = APIRouter()

@router.get("/", response_model=List[Product])
async def get_products(current_user = Depends(verify_token)):
    return products_db

@router.get("/categories", response_model=List[Category])
async def get_categories(current_user = Depends(verify_token)):
    return categories_db

@router.get("/locations", response_model=List[Location])
async def get_locations(current_user = Depends(verify_token)):
    return locations_db

@router.get("/{product_id}", response_model=Product)
async def get_product(product_id: str, current_user = Depends(verify_token)):
    product = next((p for p in products_db if p["id"] == product_id), None)
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    return product

@router.post("/", response_model=Product)
async def create_product(product: ProductCreate, current_user = Depends(require_role(["admin", "manager"]))):
    if any(p["sku"] == product.sku for p in products_db):
        raise HTTPException(status_code=400, detail="SKU déjà utilisé")
    
    new_product = {
        "id": str(uuid.uuid4()),
        "name": product.name,
        "description": product.description,
        "sku": product.sku,
        "category_id": product.category_id,
        "location_id": product.location_id,
        "quantity": product.quantity,
        "min_quantity": product.min_quantity,
        "unit_price": float(product.unit_price),
        "created_at": datetime.utcnow().isoformat()
    }
    
    products_db.append(new_product)
    create_audit_log("PRODUCT_CREATED", "product", new_product["id"], current_user["id"], {"sku": product.sku, "name": product.name})
    
    return new_product

@router.put("/{product_id}", response_model=Product)
async def update_product(product_id: str, product_update: ProductUpdate, current_user = Depends(require_role(["admin", "manager"]))):
    product = next((p for p in products_db if p["id"] == product_id), None)
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    update_data = product_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        if field == "unit_price" and value is not None:
            product[field] = float(value)
        else:
            product[field] = value
    
    create_audit_log("PRODUCT_UPDATED", "product", product_id, current_user["id"], update_data)
    
    return product

@router.delete("/{product_id}")
async def delete_product(product_id: str, current_user = Depends(require_role(["admin", "manager"]))):
    product = next((p for p in products_db if p["id"] == product_id), None)
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    products_db.remove(product)
    create_audit_log("PRODUCT_DELETED", "product", product_id, current_user["id"])
    
    return {"message": "Produit supprimé"}

@router.get("/low-stock/alerts")
async def get_low_stock_alerts(current_user = Depends(verify_token)):
    low_stock_products = [p for p in products_db if p["quantity"] <= p["min_quantity"]]
    return {
        "count": len(low_stock_products),
        "products": low_stock_products
    }
