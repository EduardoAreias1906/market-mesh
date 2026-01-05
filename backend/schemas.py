from pydantic import BaseModel, field_validator
from datetime import date, datetime
import re

class UserBase(BaseModel):
    username: str
    first_name: str
    last_name: str
    birth_date: date

class UserCreate(UserBase):
    password: str

    @field_validator('username')
    def username_no_spaces(cls, v):
        if ' ' in v:
            raise ValueError('Username must not contain spaces')
        return v

    @field_validator('birth_date')
    def check_age(cls, v):
        today = date.today()
        # Calculate age
        age = today.year - v.year - ((today.month, today.day) < (v.month, v.day))
        if age < 18:
            raise ValueError('User must be at least 18 years old')
        return v

    @field_validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not re.search(r'[0-9]', v):
            raise ValueError('Password must contain at least one number')
        if not re.search(r'[\W_]', v):
            raise ValueError('Password must contain at least one symbol')
        return v

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(UserBase):
    id: int
    
    class Config:
        from_attributes = True

class FavoriteBase(BaseModel):
    symbol: str
    asset_type: str

class FavoriteAdd(FavoriteBase):
    user_id: int

class FavoriteResponse(FavoriteBase):
    id: int
    user_id: int
    
    class Config:
        from_attributes = True

class Asset(BaseModel):
    symbol: str
    name: str # e.g. "Apple Inc." or "Bitcoin"
    price: float
    change: float
    type: str # "STOCK" or "CRYPTO"
    is_favorite: bool = False
