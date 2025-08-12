interface RoomProps {
  room: {
    id: string;
    number: string;
    type: string;
    floor: number;
    totalBeds: number;
    occupiedBeds: number;
    status: 'AVAILABLE' | 'FULL' | 'MAINTENANCE';
  };
}

export function RoomCard({ room }: RoomProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-green-100 text-green-800';
      case 'FULL':
        return 'bg-red-100 text-red-800';
      case 'MAINTENANCE':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-medium">Room {room.number}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(room.status)}`}>
          {room.status}
        </span>
      </div>
      <p className="text-sm text-gray-500">Floor {room.floor}</p>
      <p className="text-sm text-gray-500">{room.type}</p>
      <div className="mt-2">
        <div className="flex items-center justify-between">
          <span className="text-sm">Occupancy</span>
          <span className="text-sm font-medium">{room.occupiedBeds}/{room.totalBeds}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
          <div
            className="bg-blue-600 h-2 rounded-full"
            style={{ width: `${(room.occupiedBeds / room.totalBeds) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
