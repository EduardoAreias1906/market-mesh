'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { register } from '@/utils/api';
import Link from 'next/link';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        username: '',
        first_name: '',
        last_name: '',
        birth_date: '',
        password: '',
    });
    const [error, setError] = useState('');
    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        // Prevent spaces in username
        if (name === 'username' && value.includes(' ')) return;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const getPasswordStrength = (pass: string) => {
        let score = 0;
        if (pass.length >= 8) score++;
        if (/[A-Z]/.test(pass)) score++;
        if (/[a-z]/.test(pass)) score++;
        if (/[0-9]/.test(pass)) score++;
        if (/[\W_]/.test(pass)) score++;
        return score;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Client-side validations
        if (getPasswordStrength(formData.password) < 5) {
            setError("Password must contain: 8+ chars, Uppercase, Lowercase, Number, Symbol.");
            return;
        }

        try {
            await register(formData);
            router.push('/auth/login');
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-black flex items-center justify-center text-white px-4 py-8">
            <div className="max-w-md w-full bg-gray-900 p-8 rounded-lg shadow-xl border border-gray-800">
                <h2 className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Create Account</h2>

                {error && <div className="bg-red-900/50 text-red-200 p-3 rounded mb-4 text-sm border border-red-800">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-400 text-sm mb-1">First Name</label>
                            <input name="first_name" onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none" required />
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-1">Last Name</label>
                            <input name="last_name" onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none" required />
                        </div>
                    </div>

                    <div>
                        <label className="block text-gray-400 text-sm mb-1">Birth Date</label>
                        <input type="date" name="birth_date" onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none" required />
                        <p className="text-xs text-gray-500 mt-1">Must be 18+</p>
                    </div>

                    <div>
                        <label className="block text-gray-400 text-sm mb-1">Username</label>
                        <input type="text" name="username" value={formData.username} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none" required />
                    </div>

                    <div>
                        <label className="block text-gray-400 text-sm mb-1">
                            Password
                        </label>
                        <input type="password" name="password" onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none" required />
                        <div className="flex gap-1 mt-2 h-1">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className={`flex-1 rounded-full ${getPasswordStrength(formData.password) >= i ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gray-700'}`}></div>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 py-2 rounded font-semibold transition-all"
                    >
                        Register
                    </button>
                </form>

                <p className="mt-4 text-center text-gray-400 text-sm">
                    Already have an account? <Link href="/auth/login" className="text-blue-400 hover:underline">Log In</Link>
                </p>
            </div>
        </div>
    );
}
