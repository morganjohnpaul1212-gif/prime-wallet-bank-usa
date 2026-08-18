'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function BalanceControlPage() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [actionType, setActionType] = useState<'credit' | 'debit' | null>(null);
  const [processing, setProcessing] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API_URL}/api/admin/users?status=active`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(response.data.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleBalanceChange = async () => {
    if (!amount || !reason.trim()) {
      alert('Please enter amount and reason');
      return;
    }

    setProcessing(true);
    try {
      const token = localStorage.getItem('adminToken');
      const endpoint = actionType === 'credit' ? '/api/admin/balance/credit' : '/api/admin/balance/debit';
      
      await axios.post(
        `${API_URL}${endpoint}`,
        { userId: selectedUser.id, amount: parseFloat(amount), reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`Balance ${actionType}ed successfully!`);
      setSelectedUser(null);
      setAmount('');
      setReason('');
      setActionType(null);
      fetchUsers();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to process balance change');
    } finally {
      setProcessing(false);
    }
  };

  const filteredUsers = users.filter((user) =>
    user.email.toLowerCase().includes(search.toLowerCase()) ||
    user.firstName.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">Loading users...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <nav className="bg-red-900 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-white font-bold text-xl hover:text-gray-200">
            ← Admin Panel
          </Link>
          <h1 className="text-white font-bold text-2xl">Balance Control - ADMIN ONLY</h1>
          <span className="text-white">👤 Admin</span>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">User Balance Control</h2>
            <p className="text-gray-600 mt-2">⚠️ ADMIN ONLY - Users cannot fund themselves. Credit or debit user balances here.</p>
          </div>

          {/* Search */}
          <div className="p-6 border-b border-gray-200">
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          {/* Users Table */}
          {filteredUsers.length === 0 ? (
            <div className="p-6 text-center text-gray-600">
              <p className="text-lg">No active users found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">User</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Current Balance</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {user.firstName} {user.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                      <td className="px-6 py-4 text-sm font-bold text-green-600">
                        ${parseFloat(user.balance.toString()).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                          {user.accountStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold text-sm"
                        >
                          💰 Manage Balance
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full">
            <div className="bg-red-600 text-white p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold">Balance Management</h2>
              <button
                onClick={() => {
                  setSelectedUser(null);
                  setAmount('');
                  setReason('');
                  setActionType(null);
                }}
                className="text-2xl hover:text-gray-200"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6 bg-gray-50 p-4 rounded">
                <p className="text-sm text-gray-600">User</p>
                <p className="text-lg font-bold text-gray-900">{selectedUser.firstName} {selectedUser.lastName}</p>
                <p className="text-sm text-gray-600 mt-2">{selectedUser.email}</p>
                <p className="text-sm text-gray-600 mt-4">
                  <strong>Current Balance:</strong> <span className="text-green-600 font-bold">${parseFloat(selectedUser.balance.toString()).toFixed(2)}</span>
                </p>
              </div>

              {!actionType ? (
                <div className="space-y-3">
                  <button
                    onClick={() => setActionType('credit')}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg text-lg"
                  >
                    ➕ Credit Balance
                  </button>
                  <button
                    onClick={() => setActionType('debit')}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg text-lg"
                  >
                    ➖ Debit Balance
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">Amount ($)</label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      step="0.01"
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">Reason</label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      placeholder="Reason for this balance change..."
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleBalanceChange}
                      disabled={processing}
                      className={`flex-1 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50 ${
                        actionType === 'credit'
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-red-600 hover:bg-red-700'
                      }`}
                    >
                      {processing ? 'Processing...' : `${actionType === 'credit' ? 'Credit' : 'Debit'} Now`}
                    </button>
                    <button
                      onClick={() => {
                        setActionType(null);
                        setAmount('');
                        setReason('');
                      }}
                      className="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
