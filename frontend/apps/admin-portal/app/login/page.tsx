'use client';

import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function AdminLoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_URL}/api/auth/admin-login`, formData);
      localStorage.setItem('adminToken', response.data.token);
      localStorage.setItem('adminData', JSON.stringify(response.data.admin));
      router.push('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Admin login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const useDemoCredentials = () => {
    setFormData({
      email: 'admin@primewalletbank.com',
      password: 'Admin@12345',
    });
    setShowDemo(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-red-800 to-red-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-3xl">🔐</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Portal</h1>
          <p className="text-gray-600 mt-2 text-sm font-semibold">SECURE - AUTHORIZED PERSONNEL ONLY</p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">Admin Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              placeholder="admin@primewalletbank.com"
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              placeholder="••••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50 transition"
          >
            {loading ? 'Authenticating...' : 'Sign In as Admin'}
          </button>
        </form>

        <div className="mt-6 border-t border-gray-300 pt-6">
          <button
            onClick={() => setShowDemo(!showDemo)}
            className="text-sm text-blue-600 hover:underline font-semibold"
          >
            {showDemo ? '✓ Demo Credentials Loaded' : '? Use Demo Credentials'}
          </button>

          {showDemo && (
            <div className="mt-4 bg-blue-50 border border-blue-200 p-4 rounded-lg">
              <p className="text-sm text-blue-900 mb-3 font-semibold">Demo Admin Credentials:</p>
              <p className="text-sm text-blue-800 mb-2">📧 Email: <code className="bg-white px-2 py-1 rounded">admin@primewalletbank.com</code></p>
              <p className="text-sm text-blue-800 mb-4">🔒 Password: <code className="bg-white px-2 py-1 rounded">Admin@12345</code></p>
              <button
                onClick={useDemoCredentials}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2 px-3 rounded"
              >
                Load These Credentials
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-xs text-gray-600 bg-gray-50 p-3 rounded">
          <p>⚠️ This is a SECURE ADMIN PORTAL</p>
          <p className="mt-1">Unauthorized access attempts are logged and monitored</p>
        </div>
      </div>
    </div>
  );
}
