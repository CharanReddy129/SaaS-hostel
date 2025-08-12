'use client';

import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NoticeBoard } from '@/components/ui/NoticeBoard';

interface TenantProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  joinDate: string;
  roomNumber: string;
  bedNumber: string;
  rentDue: string;
  securityDeposit: number;
}

interface PaymentHistory {
  id: string;
  date: string;
  amount: number;
  type: 'RENT' | 'DEPOSIT' | 'OTHER';
  status: 'PAID' | 'PENDING' | 'FAILED';
}

export default function TenantDashboard() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<TenantProfile | null>(null);
  const [payments, setPayments] = useState<PaymentHistory[]>([]);
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    // Check if user is authenticated and has tenant role
    if (!isAuthenticated) {
      router.push('/login');
    } else if (user && !user.roles.includes('TENANT')) {
      // If user is not tenant, redirect to appropriate dashboard
      if (user.roles.includes('ADMIN')) {
        router.push('/admin/dashboard');
      } else if (user.roles.includes('OWNER')) {
        router.push('/owner/dashboard');
      } else {
        router.push('/dashboard');
      }
    } else {
      fetchDashboardData();
    }
  }, [isAuthenticated, user, router]);

  const fetchDashboardData = async () => {
    try {
      const [profileData, paymentsData, noticesData] = await Promise.all([
        fetch('/api/tenant/profile').then(res => res.json()),
        fetch('/api/tenant/payments').then(res => res.json()),
        fetch('/api/tenant/notices').then(res => res.json())
      ]);

      setProfile(profileData);
      setPayments(paymentsData.payments);
      setNotices(noticesData.notices);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Profile Card */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <h2 className="text-2xl font-semibold mb-4">Welcome, {profile?.name}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-500">Room Number</p>
            <p className="text-lg font-medium">Room {profile?.roomNumber}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Bed Number</p>
            <p className="text-lg font-medium">Bed {profile?.bedNumber}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Join Date</p>
            <p className="text-lg font-medium">
              {profile?.joinDate && new Date(profile.joinDate).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Next Rent Due</p>
            <p className="text-lg font-medium">{profile?.rentDue}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Payment History */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-semibold mb-4">Recent Payments</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payments.map(payment => (
                  <tr key={payment.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(payment.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {payment.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{payment.amount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getPaymentStatusColor(payment.status)}`}>
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notices */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-semibold mb-4">Notices</h3>
          <NoticeBoard notices={notices} />
        </div>
      </div>
    </div>
  );
}