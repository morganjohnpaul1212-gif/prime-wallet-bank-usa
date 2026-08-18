'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      fetchProfile(token);
    }
  }, []);

  const fetchProfile = async (token: string) => {
    try {
      const response = await axios.get(`${API_URL}/api/user/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700">
      {/* Header */}
      <nav className="bg-blue-950 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <span className="text-blue-900 font-bold text-lg">💳</span>
            </div>
            <h1 className="text-white font-bold text-2xl">Prime Wallet Bank USA</h1>
          </div>
          <div className="flex space-x-4">
            {isLoggedIn ? (
              <>
                <span className="text-white flex items-center">{user?.email}</span>
                <button
                  onClick={() => {
                    localStorage.removeItem('token');
                    setIsLoggedIn(false);
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="bg-white text-blue-900 px-4 py-2 rounded font-semibold hover:bg-gray-100"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {isLoggedIn ? (
          <div className="bg-white rounded-lg shadow-xl p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Welcome, {user?.firstName}!</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Balance Card */}
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white shadow-lg">
                <p className="text-sm opacity-90 mb-2">Available Balance</p>
                <p className="text-4xl font-bold">${user?.balance || '0.00'}</p>
              </div>

              {/* Account Status */}
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white shadow-lg">
                <p className="text-sm opacity-90 mb-2">Account Status</p>
                <p className="text-2xl font-bold">{user?.accountStatus || 'Pending'}</p>
              </div>

              {/* Verification Status */}
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-6 text-white shadow-lg">
                <p className="text-sm opacity-90 mb-2">Verification</p>
                <p className="text-2xl font-bold">
                  {user?.idVerificationStatus === 'approved' ? '✅ Complete' : '⏳ Pending'}
                </p>
              </div>
            </div>

            {/* Verification Steps */}
            <div className="bg-gray-50 rounded-lg p-6 mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Verification Steps</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { name: 'ID Upload', status: user?.idVerificationStatus },
                  { name: 'Card Upload', status: user?.cardVerificationStatus },
                  { name: 'PIN Request', status: user?.pinRequestStatus },
                  { name: 'Card Purchase', status: user?.cardPurchaseStatus },
                ].map((step, idx) => (
                  <div key={idx} className="text-center">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-white font-bold text-lg ${
                        step.status === 'approved'
                          ? 'bg-green-500'
                          : step.status === 'rejected'
                          ? 'bg-red-500'
                          : 'bg-yellow-500'
                      }`}
                    >
                      {step.status === 'approved' ? '✓' : step.status === 'rejected' ? '✗' : '⏳'}
                    </div>
                    <p className="font-semibold text-gray-900">{step.name}</p>
                    <p className="text-sm text-gray-600 capitalize">{step.status}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                href="/profile"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold"
              >
                📋 Complete Verification
              </Link>
              <Link
                href="/transactions"
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold"
              >
                💰 Send Money
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center text-white py-20">
            <h2 className="text-5xl font-bold mb-4">Welcome to Prime Wallet Bank USA 🇺🇸</h2>
            <p className="text-xl mb-8 opacity-90">Secure, Global Digital Banking Platform</p>
            <div className="flex justify-center space-x-4">
              <Link
                href="/login"
                className="bg-white text-blue-900 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 text-lg"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 text-lg border-2 border-white"
              >
                Create Account
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
