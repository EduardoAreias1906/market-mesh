const API_URL = 'http://localhost:8000/api';

export interface User {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    birth_date: string;
}

export interface Asset {
    symbol: string;
    name: string;
    price: number;
    change: number;
    type: 'STOCK' | 'CRYPTO';
    is_favorite: boolean;
}

export async function login(username: string, password: string): Promise<User> {
    const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || 'Login failed');
    }
    return res.json();
}

export async function register(user: any): Promise<User> {
    // Convert JS Date or string to YYYY-MM-DD if needed, but the form likely handles it
    const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || 'Registration failed');
    }
    return res.json();
}

export async function getMarketAssets(page = 1, limit = 10, userId?: number, type?: 'STOCK' | 'CRYPTO'): Promise<Asset[]> {
    let url = `${API_URL}/market/all?page=${page}&limit=${limit}`;
    if (userId) {
        url += `&user_id=${userId}`;
    }
    if (type) {
        url += `&asset_type=${type}`;
    }
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch market data');
    return res.json();
}

export async function toggleFavorite(symbol: string, assetType: string, userId: number): Promise<void> {
    const res = await fetch(`${API_URL}/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, asset_type: assetType, user_id: userId }),
    });
    if (!res.ok) throw new Error('Failed to add favorite');
}
