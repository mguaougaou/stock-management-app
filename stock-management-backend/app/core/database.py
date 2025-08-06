from datetime import datetime
from typing import Optional, List, Dict, Any
import uuid

users_db: List[Dict[str, Any]] = []
products_db: List[Dict[str, Any]] = []
stock_movements_db: List[Dict[str, Any]] = []
transactions_db: List[Dict[str, Any]] = []
audit_logs_db: List[Dict[str, Any]] = []
approvals_db: List[Dict[str, Any]] = []
categories_db: List[Dict[str, Any]] = []
locations_db: List[Dict[str, Any]] = []

def init_db():
    """Initialise la base de données avec des données de test"""
    from .security import get_password_hash
    
    categories_db.extend([
        {"id": str(uuid.uuid4()), "name": "Électronique", "description": "Appareils électroniques"},
        {"id": str(uuid.uuid4()), "name": "Mobilier", "description": "Meubles de bureau"},
        {"id": str(uuid.uuid4()), "name": "Fournitures", "description": "Fournitures de bureau"},
    ])
    
    locations_db.extend([
        {"id": str(uuid.uuid4()), "name": "Entrepôt Principal", "address": "123 Rue de l'Entrepôt"},
        {"id": str(uuid.uuid4()), "name": "Magasin Centre-Ville", "address": "456 Avenue Principale"},
        {"id": str(uuid.uuid4()), "name": "Dépôt Secondaire", "address": "789 Boulevard Industriel"},
    ])
    
    users_db.extend([
        {
            "id": str(uuid.uuid4()),
            "email": "admin@stock.com",
            "hashed_password": get_password_hash("admin123"),
            "full_name": "Administrateur Système",
            "role": "admin",
            "is_active": True,
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "manager@stock.com",
            "hashed_password": get_password_hash("manager123"),
            "full_name": "Gestionnaire Principal",
            "role": "manager",
            "is_active": True,
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "operator@stock.com",
            "hashed_password": get_password_hash("operator123"),
            "full_name": "Opérateur Stock",
            "role": "operator",
            "is_active": True,
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "auditor@stock.com",
            "hashed_password": get_password_hash("auditor123"),
            "full_name": "Auditeur Interne",
            "role": "auditor",
            "is_active": True,
            "created_at": datetime.utcnow().isoformat()
        }
    ])
    
    products_db.extend([
        {
            "id": str(uuid.uuid4()),
            "name": "Ordinateur Portable Dell",
            "description": "Ordinateur portable professionnel",
            "sku": "DELL-LAP-001",
            "category_id": categories_db[0]["id"],
            "location_id": locations_db[0]["id"],
            "quantity": 25,
            "min_quantity": 5,
            "unit_price": 899.99,
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Chaise de Bureau",
            "description": "Chaise ergonomique de bureau",
            "sku": "CHAIR-ERG-001",
            "category_id": categories_db[1]["id"],
            "location_id": locations_db[0]["id"],
            "quantity": 15,
            "min_quantity": 3,
            "unit_price": 299.99,
            "created_at": datetime.utcnow().isoformat()
        }
    ])

def get_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    return next((user for user in users_db if user["email"] == email), None)

def get_user_by_id(user_id: str) -> Optional[Dict[str, Any]]:
    return next((user for user in users_db if user["id"] == user_id), None)

def create_audit_log(action: str, entity_type: str, entity_id: str, user_id: str, details: Dict[str, Any] = None):
    audit_log = {
        "id": str(uuid.uuid4()),
        "action": action,
        "entity_type": entity_type,
        "entity_id": entity_id,
        "user_id": user_id,
        "details": details or {},
        "timestamp": datetime.utcnow().isoformat()
    }
    audit_logs_db.append(audit_log)
    return audit_log
