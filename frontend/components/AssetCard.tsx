'use client';

import { Asset } from '@/utils/api';

interface AssetCardProps {
    asset: Asset;
    onToggleFavorite: (symbol: string, type: string) => void;
}

export default function AssetCard({ asset, onToggleFavorite }: AssetCardProps) {
    const isPositive = asset.change >= 0;

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 w-full hover:border-blue-500 transition-all shadow-lg group relative">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-white font-bold text-xl">{asset.symbol}</h3>
                    <p className="text-xs text-gray-400 font-semibold tracking-wider truncate max-w-[150px]">{asset.name}</p>
                    <span className="text-[10px] bg-gray-800 text-blue-300 px-1.5 py-0.5 rounded mt-1 inline-block">{asset.type}</span>
                </div>

                <button
                    onClick={() => onToggleFavorite(asset.symbol, asset.type)}
                    className={`text-2xl transition-transform active:scale-95 ${asset.is_favorite ? 'text-red-500' : 'text-gray-600 hover:text-gray-400'}`}
                >
                    {asset.is_favorite ? '♥' : '♡'}
                </button>
            </div>

            <div className="mt-4">
                <div className="text-3xl font-bold text-white">
                    ${asset.price.toLocaleString()}
                </div>
                <div className={`text-sm font-medium mt-1 flex items-center ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                    <span className="mr-1">{isPositive ? '▲' : '▼'}</span>
                    {Math.abs(asset.change).toFixed(2)}%
                </div>
            </div>
        </div>
    );
}