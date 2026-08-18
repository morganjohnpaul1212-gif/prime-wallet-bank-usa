'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function VerificationsPage() {
  const router = useRouter();
  const [verifications, setVerifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processingAction, setProcessingAction] = useState(false);

  useEffect(() => {
    fetchVerifications();
  }, [page]);

  const fetchVerifications = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API_URL}/api/admin/verifications/pending?page=${page}&limit=20`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVerifications(response.data.data);
    } catch (error) {
      console.error('Failed to fetch verifications:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReject = async (userId: string, type: string, approve: boolean) => {
    if (!approve && !rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    setProcessingAction(true);
    try {
      const token = localStorage.getItem('adminToken');
      if (approve) {
        await axios.post(
          `${API_URL}/api/admin/verifications/approve`,
          { userId, type },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert(`${type} verification approved!`);
      } else {
        await axios.post(
          `${API_URL}/api/admin/verifications/reject`,
          { userId, type, reason: rejectionReason },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert(`${type} verification rejected!`);
      }
      setSelectedUser(null);
      setActionType(null);
      setRejectionReason('');
      fetchVerifications();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to process verification');
    } finally {
      setProcessingAction(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">Loading verifications...</p>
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
          <h1 className="text-white font-bold text-2xl">Document & Card Verification Review</h1>
          <span className="text-white">👤 Admin</span>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">Pending Verifications ({verifications.length})</h2>
            <p className="text-gray-600 mt-2">Review and approve/reject user documents, cards, PIN requests, and card purchases</p>
          </div>

          {verifications.length === 0 ? (
            <div className="p-6 text-center text-gray-600">
              <p className="text-lg">✅ No pending verifications! All users verified.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">User</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">ID Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Card Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">PIN Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Card Purchase</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {verifications.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {user.firstName} {user.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            user.idVerificationStatus === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : user.idVerificationStatus === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {user.idVerificationStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            user.cardVerificationStatus === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : user.cardVerificationStatus === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {user.cardVerificationStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            user.pinRequestStatus === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : user.pinRequestStatus === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {user.pinRequestStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            user.cardPurchaseStatus === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : user.cardPurchaseStatus === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {user.cardPurchaseStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold text-sm"
                        >
                          Review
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

      {/* Modal for Review */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="sticky top-0 bg-red-600 text-white p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold">Review Verification</h2>
              <button
                onClick={() => {
                  setSelectedUser(null);
                  setActionType(null);
                  setRejectionReason('');
                }}
                className="text-2xl hover:text-gray-200"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">User Information</h3>
                <p className="text-gray-700"><strong>Name:</strong> {selectedUser.firstName} {selectedUser.lastName}</p>
                <p className="text-gray-700"><strong>Email:</strong> {selectedUser.email}</p>
                <p className="text-gray-700"><strong>Phone:</strong> {selectedUser.phoneNumber || 'N/A'}</p>
                <p className="text-gray-700"><strong>Country:</strong> {selectedUser.country || 'N/A'}</p>
              </div>

              {/* Document Images */}
              <div className="mb-6 grid grid-cols-2 gap-4">
                {selectedUser.idFrontUrl && (
                  <div>
                    <p className="font-semibold text-gray-900 mb-2">ID Front</p>
                    <img src={selectedUser.idFrontUrl} alt="ID Front" className="w-full border border-gray-300 rounded" />
                  </div>
                )}
                {selectedUser.idBackUrl && (
                  <div>
                    <p className="font-semibold text-gray-900 mb-2">ID Back</p>
                    <img src={selectedUser.idBackUrl} alt="ID Back" className="w-full border border-gray-300 rounded" />
                  </div>
                )}
                {selectedUser.cardFrontUrl && (
                  <div>
                    <p className="font-semibold text-gray-900 mb-2">Card Front</p>
                    <img src={selectedUser.cardFrontUrl} alt="Card Front" className="w-full border border-gray-300 rounded" />
                  </div>
                )}
                {selectedUser.cardBackUrl && (
                  <div>
                    <p className="font-semibold text-gray-900 mb-2">Card Back</p>
                    <img src={selectedUser.cardBackUrl} alt="Card Back" className="w-full border border-gray-300 rounded" />
                  </div>
                )}
              </div>

              {/* Verification Details */}
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Verification Status</h3>
                <div className="space-y-3">
                  {selectedUser.idVerificationStatus === 'pending' && (
                    <div className="bg-yellow-50 p-4 rounded border border-yellow-200">
                      <p className="font-semibold text-yellow-900">⏳ ID Verification - Pending</p>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleApproveReject(selectedUser.id, 'id', true)}
                          disabled={processingAction}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded disabled:opacity-50"
                        >
                          ✓ Approve
                        </button>
                        <button
                          onClick={() => setActionType('reject_id')}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                        >
                          ✕ Reject
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedUser.cardVerificationStatus === 'pending' && (
                    <div className="bg-yellow-50 p-4 rounded border border-yellow-200">
                      <p className="font-semibold text-yellow-900">⏳ Card Verification - Pending</p>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleApproveReject(selectedUser.id, 'card', true)}
                          disabled={processingAction}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded disabled:opacity-50"
                        >
                          ✓ Approve
                        </button>
                        <button
                          onClick={() => setActionType('reject_card')}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                        >
                          ✕ Reject
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedUser.pinRequestStatus === 'pending' && (
                    <div className="bg-yellow-50 p-4 rounded border border-yellow-200">
                      <p className="font-semibold text-yellow-900">⏳ PIN Request - Pending</p>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleApproveReject(selectedUser.id, 'pin', true)}
                          disabled={processingAction}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded disabled:opacity-50"
                        >
                          ✓ Approve
                        </button>
                        <button
                          onClick={() => setActionType('reject_pin')}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                        >
                          ✕ Reject
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedUser.cardPurchaseStatus === 'pending' && (
                    <div className="bg-yellow-50 p-4 rounded border border-yellow-200">
                      <p className="font-semibold text-yellow-900">⏳ Card Purchase - Pending</p>
                      <p className="text-sm text-yellow-800 mt-2">User has requested to purchase Prime Wallet Bank ATM Card</p>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleApproveReject(selectedUser.id, 'card_purchase', true)}
                          disabled={processingAction}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded disabled:opacity-50"
                        >
                          ✓ Approve (Virtual Card Issued)
                        </button>
                        <button
                          onClick={() => setActionType('reject_card_purchase')}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                        >
                          ✕ Reject
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Rejection Reason Input */}
              {actionType && actionType.startsWith('reject') && (
                <div className="mb-6 bg-red-50 p-4 rounded border border-red-200">
                  <label className="block font-semibold text-red-900 mb-2">Rejection Reason:</label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full px-4 py-2 border border-red-300 rounded focus:outline-none focus:ring-2 focus:ring-red-600"
                    placeholder="Explain why this verification is being rejected..."
                    rows={3}
                  />
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => {
                        const type = actionType.replace('reject_', '');
                        handleApproveReject(selectedUser.id, type, false);
                      }}
                      disabled={processingAction}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded disabled:opacity-50"
                    >
                      Confirm Rejection
                    </button>
                    <button
                      onClick={() => {
                        setActionType(null);
                        setRejectionReason('');
                      }}
                      className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded"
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
