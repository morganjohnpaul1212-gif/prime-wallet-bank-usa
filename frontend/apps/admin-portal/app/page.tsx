'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminHome() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [admin, setAdmin] = useState<any>(null);

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
      setIsLoggedIn(true);
      const adminData = localStorage.getItem('adminData');
      if (adminData) {
        setAdmin(JSON.parse(adminData));
      }
    } else {
      router.push('/login');
    }
  }, [router]);

  if (!isLoggedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Admin Header */}
      <nav className="bg-red-900 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <span className="text-red-900 font-bold text-lg">🔐</span>
            </div>
            <h1 className="text-white font-bold text-2xl">Admin Panel - Prime Wallet Bank</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-white font-semibold">{admin?.email}</span>
            <button
              onClick={() => {
                localStorage.removeItem('adminToken');
                localStorage.removeItem('adminData');
                router.push('/login');
              }}
              className="bg-red-700 hover:bg-red-800 text-white px-4 py-2 rounded font-semibold"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h2>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-semibold uppercase tracking-wider">Pending Verifications</p>
            <p className="text-4xl font-bold text-blue-600 mt-2">--</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-semibold uppercase tracking-wider">Active Users</p>
            <p className="text-4xl font-bold text-green-600 mt-2">--</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-semibold uppercase tracking-wider">Total Transactions</p>
            <p className="text-4xl font-bold text-purple-600 mt-2">--</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-semibold uppercase tracking-wider">Platform Balance</p>
            <p className="text-4xl font-bold text-orange-600 mt-2">$--</p>
          </div>
        </div>

        {/* Admin Menu */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            href="/verifications"
            className="bg-white rounded-lg shadow hover:shadow-lg p-6 transition transform hover:scale-105"
          >
            <div className="text-4xl mb-4">📋</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Verification Review</h3>
            <p className="text-gray-600">Review and approve/reject user documents, ID, cards, and PIN requests</p>
          </Link>

          <Link
            href="/balance-control"
            className="bg-white rounded-lg shadow hover:shadow-lg p-6 transition transform hover:scale-105"
          >
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Balance Control</h3>
            <p className="text-gray-600">Credit or debit user balances. ADMIN ONLY - users cannot self-fund</p>
          </Link>

          <Link
            href="/users"
            className="bg-white rounded-lg shadow hover:shadow-lg p-6 transition transform hover:scale-105"
          >
            <div className="text-4xl mb-4">👥</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">User Management</h3>
            <p className="text-gray-600">View all users, their status, freeze/suspend/delete accounts</p>
          </Link>

          <Link
            href="/transactions"
            className="bg-white rounded-lg shadow hover:shadow-lg p-6 transition transform hover:scale-105"
          >
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Transactions</h3>
            <p className="text-gray-600">Monitor all transactions, filter, search, and export to CSV</p>
          </Link>

          <Link
            href="/card-management"
            className="bg-white rounded-lg shadow hover:shadow-lg p-6 transition transform hover:scale-105"
          >
            <div className="text-4xl mb-4">🎴</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Card Management</h3>
            <p className="text-gray-600">Issue, freeze, unfreeze, or block Prime Wallet ATM cards</p>
          </Link>

          <Link
            href="/audit-logs"
            className="bg-white rounded-lg shadow hover:shadow-lg p-6 transition transform hover:scale-105"
          >
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Audit Logs</h3>
            <p className="text-gray-600">Full audit trail of all admin actions with timestamps and IP addresses</p>
          </Link>
        </div>

        <div className="mt-8 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <p className="text-yellow-800">
            <strong>⚠️ IMPORTANT:</strong> This is a secure admin panel. All actions are logged and monitored. Users cannot fund their own accounts - only admins can credit/debit balances.
          </p>
        </div>
      </div>
    </div>
  );
}
