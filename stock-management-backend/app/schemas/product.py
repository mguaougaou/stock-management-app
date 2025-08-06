from pydantic import BaseModel
from typing import Optional
from decimal import Decimal

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    sku: str
    category_id: str
    location_id: str
    quantity: int
    min_quantity: int
    unit_price: Decimal

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    sku: Optional[str] = None
    category_id: Optional[str] = None
    location_id: Optional[str] = None
    quantity: Optional[int] = None
    min_quantity: Optional[int] = None
    unit_price: Optional[Decimal] = None

class Product(ProductBase):
    id: str
    created_at: str

    class Config:
        from_attributes = True

class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class Category(CategoryBase):
    id: str

class LocationBase(BaseModel):
    name: str
    address: Optional[str] = None

class LocationCreate(LocationBase):
    pass

class Location(LocationBase):
    id: str
