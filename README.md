# MarketTracker

MarketTracker is a full-stack web application designed to track real-time prices of **Stocks** and **Cryptocurrencies** in a unified, modern interface. It features complete user authentication, personalized favorites, and category filtering.

## 🚀 Features

-   **Unified Market View**: Track top 50 Stocks (AAPL, TSLA, NVDA...) and top 50 Cryptocurrencies (BTC, ETH, SOL...) in one place.
-   **Real-time Data**: Fetches live market data using `yfinance`.
-   **Category Filtering**: Seamlessly switch between "All", "Stocks", and "Crypto" views.
-   **User Authentication**: Secure registration and login (18+ age verification, complexity rules).
-   **Persisted Favorites**: Mark assets as favorites to track them across sessions.
-   **Pagination**: Efficiently browse assets with paginated views.

## 🛠 Tech Stack

-   **Frontend**: Next.js 14, TailwindCSS, TypeScript
-   **Backend**: FastAPI (Python), SQLAlchemy, SQLite
-   **Database**: SQLite (local)
-   **Authentication**: Bcrypt password hashing

## 📦 Installation & Setup

### Prerequisites
-   Node.js (v18+)
-   Python (v3.10+)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/market-mesh.git
cd market-mesh
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```
To start the backend server:
```bash
uvicorn main:app --reload
```
*Server running at http://localhost:8000*

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
```
To start the frontend application:
```bash
npm run dev
```
*App running at http://localhost:3000*

## 📝 Usage

1.  Open [http://localhost:3000](http://localhost:3000).
2.  **Register** a new account (You must be 18+).
3.  **Login** with your credentials.
4.  Use the **Stocks/Crypto** buttons to filter assets.
5.  Click the **Heart** icon to save favorites.

## 📄 License
MIT
