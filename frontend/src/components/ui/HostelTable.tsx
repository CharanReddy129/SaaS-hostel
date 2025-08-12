import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Hostel {
  id: string;
  name: string;
  address: string;
  totalBeds: number;
  occupiedBeds: number;
}

interface HostelTableProps {
  hostels: Hostel[];
  searchTerm: string;
}

export default function HostelTable({ hostels, searchTerm }: HostelTableProps) {
  const router = useRouter();
  const [sortField, setSortField] = useState<keyof Hostel>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Filter hostels based on search term
  const filteredHostels = hostels.filter(hostel =>
    hostel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hostel.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort hostels
  const sortedHostels = [...filteredHostels].sort((a, b) => {
    if (sortField === 'name' || sortField === 'address') {
      return sortDirection === 'asc'
        ? a[sortField].localeCompare(b[sortField])
        : b[sortField].localeCompare(a[sortField]);
    }
    return sortDirection === 'asc'
      ? (a[sortField] as number) - (b[sortField] as number)
      : (b[sortField] as number) - (a[sortField] as number);
  });

  const handleSort = (field: keyof Hostel) => {
    if (field === sortField) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th onClick={() => handleSort('name')} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer">
              Hostel Name {sortField === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('address')} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer">
              Address {sortField === 'address' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('totalBeds')} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer">
              Total Beds {sortField === 'totalBeds' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('occupiedBeds')} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer">
              Occupied Beds {sortField === 'occupiedBeds' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Vacancy Rate
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedHostels.map(hostel => (
            <tr key={hostel.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">{hostel.name}</td>
              <td className="px-6 py-4 whitespace-nowrap">{hostel.address}</td>
              <td className="px-6 py-4 whitespace-nowrap">{hostel.totalBeds}</td>
              <td className="px-6 py-4 whitespace-nowrap">{hostel.occupiedBeds}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                {((hostel.totalBeds - hostel.occupiedBeds) / hostel.totalBeds * 100).toFixed(1)}%
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <button
                  onClick={() => router.push(`/admin/hostels/${hostel.id}`)}
                  className="text-indigo-600 hover:text-indigo-900 mr-4"
                >
                  View
                </button>
                <button
                  onClick={() => router.push(`/admin/hostels/${hostel.id}/edit`)}
                  className="text-indigo-600 hover:text-indigo-900"
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
