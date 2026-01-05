'use client';

interface PaginationProps {
    page: number;
    onPageChange: (newPage: number) => void;
    hasMore: boolean;
}

export default function Pagination({ page, onPageChange, hasMore }: PaginationProps) {
    return (
        <div className="flex justify-center space-x-4 mt-8">
            <button
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
                className="px-4 py-2 bg-gray-800 rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                Previous
            </button>
            <span className="px-4 py-2 text-gray-400 font-mono">Page {page}</span>
            <button
                onClick={() => onPageChange(page + 1)}
                disabled={!hasMore}
                className="px-4 py-2 bg-gray-800 rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                Next
            </button>
        </div>
    );
}
