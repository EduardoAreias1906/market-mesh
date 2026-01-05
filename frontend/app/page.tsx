'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AssetCard from '@/components/AssetCard';
import Pagination from '@/components/Pagination';
import { getMarketAssets, toggleFavorite, Asset, User } from '@/utils/api';

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<'ALL' | 'STOCK' | 'CRYPTO'>('ALL');
  const router = useRouter();

  useEffect(() => {
    // Check auth
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/auth/login');
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [router]);

  // Reset page when switching tabs
  const handleTabChange = (tab: 'ALL' | 'STOCK' | 'CRYPTO') => {
    setActiveTab(tab);
    setPage(1);
  };

  useEffect(() => {
    if (!user) return;

    const fetchAssets = async () => {
      setLoading(true);
      try {
        const typeFilter = activeTab === 'ALL' ? undefined : activeTab;
        const data = await getMarketAssets(page, 10, user.id, typeFilter);
        setAssets(data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };

    fetchAssets();
  }, [page, user, activeTab]);

  const handleToggleFavorite = async (symbol: string, type: string) => {
    if (!user) return;

    // Optimistic update
    setAssets(prev => prev.map(a =>
      a.symbol === symbol ? { ...a, is_favorite: !a.is_favorite } : a
    ));

    try {
      await toggleFavorite(symbol, type, user.id);
    } catch (error) {
      // Revert on failure
      setAssets(prev => prev.map(a =>
        a.symbol === symbol ? { ...a, is_favorite: !a.is_favorite } : a
      ));
      console.error("Favorite toggle failed");
    }
  };

  if (!user) return null; // Or a loading spinner while redirecting

  return (
    <main className="min-h-screen bg-black p-4 md:p-8 text-white max-w-7xl mx-auto">
      {/* Header */}
      <header className="mb-8 flex flex-col md:flex-row justify-between items-center border-b border-gray-800 pb-4 gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            MarketTracker
          </h1>
          <p className="text-gray-400 text-sm mt-1">Welcome, {user.first_name}</p>
        </div>

        <div className="flex gap-4 items-center">
          <button
            onClick={() => {
              localStorage.removeItem('user');
              router.push('/auth/login');
            }}
            className="text-sm text-gray-400 hover:text-white"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Grid */}
      <section>
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div className="flex bg-gray-900 p-1 rounded-lg">
            <button
              onClick={() => handleTabChange('ALL')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'ALL' ? 'bg-gray-700 text-white shadow' : 'text-gray-400 hover:text-white'}`}
            >
              All
            </button>
            <button
              onClick={() => handleTabChange('STOCK')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'STOCK' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Stocks
            </button>
            <button
              onClick={() => handleTabChange('CRYPTO')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'CRYPTO' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Crypto
            </button>
          </div>
          <div className="text-sm text-gray-500">Page {page} of 5</div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-40 bg-gray-900 rounded-xl border border-gray-800"></div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {assets.map((asset) => (
                <AssetCard
                  key={asset.symbol}
                  asset={asset}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>

            <Pagination
              page={page}
              onPageChange={setPage}
              hasMore={page < 5}
            />
          </>
        )}
      </section>
    </main>
  );
}