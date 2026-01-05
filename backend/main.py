from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import yfinance as yf
from typing import List

import models, database, schemas, utils, assets

# 1. Create Database Tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI()

# 2. Allow Frontend to talk to Backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get DB session
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- API Routes ---

@app.get("/")
def read_root():
    return {"message": "Market Tracker API is running"}

# --- Auth Routes ---

@app.post("/api/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = utils.get_password_hash(user.password)
    db_user = models.User(
        username=user.username,
        first_name=user.first_name,
        last_name=user.last_name,
        birth_date=user.birth_date.isoformat(), # Store as string
        password_hash=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    # Parse back the date string to date object for response model
    db_user.birth_date = user.birth_date 
    return db_user

@app.post("/api/login", response_model=schemas.UserResponse)
def login(credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == credentials.username).first()
    if not user or not utils.verify_password(credentials.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    
    # Simple response: Just return the user (frontend will store ID/Context)
    # Convert stored string date back to date object
    if isinstance(user.birth_date, str):
        from datetime import datetime
        user.birth_date = datetime.strptime(user.birth_date, "%Y-%m-%d").date()
        
    return user

# --- Market Routes ---

@app.get("/api/market/all", response_model=List[schemas.Asset])
def get_all_market_data(
    page: int = 1, 
    limit: int = 10, 
    user_id: int = Query(None),
    asset_type: str = Query(None), # Optional: STOCK or CRYPTO
    db: Session = Depends(get_db)
):
    # 1. Filter by Type first
    filtered_assets = assets.ASSETS
    if asset_type:
        filtered_assets = [a for a in assets.ASSETS if a["type"] == asset_type]

    # 2. Paginate
    start = (page - 1) * limit
    end = start + limit
    paginated_assets = filtered_assets[start:end]
    
    if not paginated_assets:
        return []

    symbols = [a["symbol"] for a in paginated_assets]
    
    # Batch fetch data
    data = yf.download(symbols, period="1d", group_by='ticker', threads=True, progress=False)

    # Fetch user favorites if user_id is provided
    user_favorites = set()
    if user_id:
        favs = db.query(models.Favorite).filter(models.Favorite.user_id == user_id).all()
        user_favorites = {f.symbol for f in favs}

    results = []
    
    for asset_info in paginated_assets:
        sym = asset_info["symbol"]
        
        # Handle yfinance data structure
        if len(symbols) == 1:
             ticker_data = data
        else:
             try:
                ticker_data = data[sym]
             except KeyError:
                ticker_data = data # Fallback or empty

        current_price = 0.0
        change_percent = 0.0
        
        if not ticker_data.empty:
            try:
                # Safe access to scalar values
                close = ticker_data['Close'].iloc[-1]
                open_p = ticker_data['Open'].iloc[-1]

                # Handle potential Series vs scalar
                if hasattr(close, 'item'): close = close.item()
                if hasattr(open_p, 'item'): open_p = open_p.item()

                import math
                if not math.isnan(close):
                    current_price = float(close)
                
                if not math.isnan(open_p) and open_p != 0:
                    change_percent = ((current_price - open_p) / open_p) * 100
            except Exception as e:
                print(f"Error parsing data for {sym}: {e}")

        results.append({
            "symbol": sym,
            "name": asset_info["name"],
            "type": asset_info["type"],
            "price": round(current_price, 2),
            "change": round(change_percent, 2),
            "is_favorite": sym in user_favorites
        })
        
    return results

@app.get("/api/market/{symbol}")
def get_market_data(symbol: str):
    # Keep support for single asset details if needed
    try:
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period="1d")
        if hist.empty:
            raise HTTPException(status_code=404, detail="Symbol not found")
        current = hist['Close'].iloc[-1]
        open_p = hist['Open'].iloc[-1]
        change = ((current - open_p) / open_p) * 100
        return {
            "symbol": symbol,
            "price": round(current, 2),
            "change": round(change, 2),
            "currency": ticker.info.get('currency', 'USD')
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/favorites", response_model=schemas.FavoriteResponse)
def add_favorite(fav: schemas.FavoriteAdd, db: Session = Depends(get_db)):
    db_fav = models.Favorite(symbol=fav.symbol, asset_type=fav.asset_type, user_id=fav.user_id)
    db.add(db_fav)
    db.commit()
    db.refresh(db_fav)
    return db_fav

@app.get("/api/favorites/{user_id}", response_model=List[schemas.FavoriteResponse])
def get_favorites(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.Favorite).filter(models.Favorite.user_id == user_id).all()