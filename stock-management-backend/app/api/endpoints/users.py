from fastapi import APIRouter, HTTPException, Depends
from typing import List
from ...core.security import verify_token, require_role, get_password_hash
from ...core.database import users_db, get_user_by_id, create_audit_log
from ...schemas.user import User, UserCreate, UserUpdate
import uuid
from datetime import datetime

router = APIRouter()

@router.get("/me", response_model=User)
async def get_current_user(current_user = Depends(verify_token)):
    return current_user

@router.get("/", response_model=List[User])
async def get_users(current_user = Depends(require_role(["admin", "manager"]))):
    return users_db

@router.post("/", response_model=User)
async def create_user(user: UserCreate, current_user = Depends(require_role(["admin"]))):
    if any(u["email"] == user.email for u in users_db):
        raise HTTPException(status_code=400, detail="Email déjà utilisé")
    
    new_user = {
        "id": str(uuid.uuid4()),
        "email": user.email,
        "hashed_password": get_password_hash(user.password),
        "full_name": user.full_name,
        "role": user.role,
        "is_active": True,
        "created_at": datetime.utcnow().isoformat()
    }
    
    users_db.append(new_user)
    create_audit_log("USER_CREATED", "user", new_user["id"], current_user["id"], {"email": user.email, "role": user.role})
    
    return new_user

@router.put("/{user_id}", response_model=User)
async def update_user(user_id: str, user_update: UserUpdate, current_user = Depends(require_role(["admin"]))):
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    
    update_data = user_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        user[field] = value
    
    create_audit_log("USER_UPDATED", "user", user_id, current_user["id"], update_data)
    
    return user

@router.delete("/{user_id}")
async def delete_user(user_id: str, current_user = Depends(require_role(["admin"]))):
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    
    users_db.remove(user)
    create_audit_log("USER_DELETED", "user", user_id, current_user["id"])
    
    return {"message": "Utilisateur supprimé"}
