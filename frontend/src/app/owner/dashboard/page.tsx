'use client';

import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { RoomCard } from '@/components/ui/RoomCard';
import { TenantList } from '@/components/ui/TenantList';
import { NoticeBoard } from '@/components/ui/NoticeBoard';

interface HostelStats {
  totalRooms: number;
  occupiedRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  totalTenants: number;
  notices: number;
}

export default function OwnerDashboard() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<HostelStats | null>(null);
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    // Check if user is authenticated and has owner role
    if (!isAuthenticated) {
      router.push('/login');
    } else if (user && !user.roles.includes('OWNER')) {
      // If user is not owner, redirect to appropriate dashboard
      if (user.roles.includes('ADMIN')) {
        router.push('/admin/dashboard');
      } else if (user.roles.includes('TENANT')) {
        router.push('/tenant/dashboard');
      } else {
        router.push('/dashboard');
      }
    } else {
      fetchDashboardData();
    }
  }, [isAuthenticated, user, router]);

  const fetchDashboardData = async () => {
    try {
      const [statsData, roomsData, tenantsData, noticesData] = await Promise.all([
        fetch('/api/owner/stats').then(res => res.json()),
        fetch('/api/owner/rooms').then(res => res.json()),
        fetch('/api/owner/tenants').then(res => res.json()),
        fetch('/api/owner/notices').then(res => res.json())
      ]);

      setStats(statsData);
      setRooms(roomsData.rooms);
      setTenants(tenantsData.tenants);
      setNotices(noticesData.notices);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-medium text-gray-900">Room Status</h3>
          <div className="mt-2">
            <p className="text-3xl font-bold">{stats?.occupiedRooms}/{stats?.totalRooms}</p>
            <p className="text-sm text-gray-500">Occupied Rooms</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-medium text-gray-900">Bed Status</h3>
          <div className="mt-2">
            <p className="text-3xl font-bold">{stats?.occupiedBeds}/{stats?.totalBeds}</p>
            <p className="text-sm text-gray-500">Occupied Beds</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-medium text-gray-900">Total Tenants</h3>
          <div className="mt-2">
            <p className="text-3xl font-bold">{stats?.totalTenants}</p>
            <p className="text-sm text-gray-500">Active Tenants</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Rooms Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Rooms</h2>
            <button
              onClick={() => router.push('/owner/rooms')}
              className="text-indigo-600 hover:text-indigo-800"
            >
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rooms.slice(0, 4).map((room: any) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        </div>

        {/* Tenants Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Recent Tenants</h2>
            <button
              onClick={() => router.push('/owner/tenants')}
              className="text-indigo-600 hover:text-indigo-800"
            >
              View All
            </button>
          </div>
          <TenantList tenants={tenants.slice(0, 5)} />
        </div>
      </div>

      {/* Notices Section */}
      <div className="mt-8 bg-white p-6 rounded-lg shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Notices & Announcements</h2>
          <button
            onClick={() => router.push('/owner/notices/new')}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            Post Notice
          </button>
        </div>
        <NoticeBoard notices={notices} />
      </div>
    </div>
  );
}