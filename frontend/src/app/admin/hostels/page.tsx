'use client';

import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import HostelTable from '@/components/ui/HostelTable';

export default function HostelsManagement() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [hostels, setHostels] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Check if user is authenticated and has admin role
    if (!isAuthenticated) {
      router.push('/login');
    } else if (user && !user.roles.includes('ADMIN')) {
      // If user is not admin, redirect to appropriate dashboard
      if (user.roles.includes('OWNER')) {
        router.push('/owner/dashboard');
      } else if (user.roles.includes('TENANT')) {
        router.push('/tenant/dashboard');
      } else {
        router.push('/dashboard');
      }
    } else {
      // Fetch hostels from the API
      const fetchHostels = async () => {
        try {
          const response = await fetch('/api/hostels');
          const data = await response.json();
          setHostels(data.hostels);
        } catch (error) {
          console.error('Failed to fetch hostels:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchHostels();
    }
  }, [isAuthenticated, user, router]);

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Hostels Management</h1>
        <button
          onClick={() => router.push('/admin/hostels/new')}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
        >
          Add New Hostel
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search hostels..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <HostelTable hostels={hostels} searchTerm={searchTerm} />
    </div>
  );
}