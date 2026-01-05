from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    first_name = Column(String)
    last_name = Column(String)
    birth_date = Column(String)  # Storing as YYYY-MM-DD string for simplicity
    password_hash = Column(String)

    # Relationship to watchlist
    favorites = relationship("Favorite", back_populates="owner")

class Favorite(Base):
    __tablename__ = "favorites"
    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, index=True) # e.g., "AAPL" or "BTC-USD"
    asset_type = Column(String)         # "STOCK" or "CRYPTO"
    user_id = Column(Integer, ForeignKey("users.id"))
    
    owner = relationship("User", back_populates="favorites")