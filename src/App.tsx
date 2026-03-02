import { useState, useMemo } from 'react';

// Types
interface Vehicle {
  id: number;
  name: string;
  plateNumber: string;
  vignetteExpiry: string;
  insuranceExpiry: string;
  inspectionExpiry: string;
}

interface ExpirationItem {
  type: 'vignette' | 'insurance' | 'inspection';
  label: string;
  date: string;
  color: string;
  bgColor: string;
  icon: string;
}

// Initial data for 15 vehicles
const initialVehicles: Vehicle[] = Array.from({ length: 15 }, (_, i) => ({
  id: i + 1,
  name: `Vehicle ${i + 1}`,
  plateNumber: `ABC-${String(i + 1).padStart(3, '0')}`,
  vignetteExpiry: new Date(Date.now() + Math.random() * 10000000000).toISOString().split('T')[0],
  insuranceExpiry: new Date(Date.now() + Math.random() * 10000000000).toISOString().split('T')[0],
  inspectionExpiry: new Date(Date.now() + Math.random() * 10000000000).toISOString().split('T')[0],
}));

// Helper function to calculate days until expiration
const getDaysUntil = (dateString: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(dateString);
  expiry.setHours(0, 0, 0, 0);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Helper function to get status based on days until expiration
const getStatus = (days: number): { status: string; color: string; bgColor: string } => {
  if (days < 0) {
    return { status: 'EXPIRED', color: 'text-red-600', bgColor: 'bg-red-100' };
  } else if (days <= 7) {
    return { status: 'URGENT', color: 'text-orange-600', bgColor: 'bg-orange-100' };
  } else if (days <= 30) {
    return { status: 'SOON', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
  }
  return { status: 'OK', color: 'text-green-600', bgColor: 'bg-green-100' };
};

// Format date for display
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export default function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Get expiration items for a vehicle
  const getExpirationItems = (vehicle: Vehicle): ExpirationItem[] => [
    {
      type: 'vignette',
      label: 'Vignette',
      date: vehicle.vignetteExpiry,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      icon: '🎫',
    },
    {
      type: 'insurance',
      label: 'Civil Liability Insurance',
      date: vehicle.insuranceExpiry,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      icon: '🛡️',
    },
    {
      type: 'inspection',
      label: 'Annual Technical Inspection',
      date: vehicle.inspectionExpiry,
      color: 'text-teal-600',
      bgColor: 'bg-teal-100',
      icon: '🔧',
    },
  ];

  // Filter vehicles
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const matchesSearch =
        vehicle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.plateNumber.toLowerCase().includes(searchTerm.toLowerCase());

      if (filterStatus === 'all') return matchesSearch;

      const allExpirations = getExpirationItems(vehicle);
      const hasStatus = allExpirations.some((item) => {
        const days = getDaysUntil(item.date);
        const status = getStatus(days);
        return status.status.toLowerCase() === filterStatus.toLowerCase();
      });

      return matchesSearch && hasStatus;
    });
  }, [vehicles, searchTerm, filterStatus]);

  // Statistics
  const stats = useMemo(() => {
    const total = vehicles.length;
    let expired = 0;
    let urgent = 0;
    let soon = 0;

    vehicles.forEach((vehicle) => {
      getExpirationItems(vehicle).forEach((item) => {
        const days = getDaysUntil(item.date);
        const status = getStatus(days);
        if (status.status === 'EXPIRED') expired++;
        else if (status.status === 'URGENT') urgent++;
        else if (status.status === 'SOON') soon++;
      });
    });

    return { total, expired, urgent, soon };
  }, [vehicles]);

  // Handle save vehicle
  const handleSave = () => {
    if (editingVehicle) {
      setVehicles(vehicles.map((v) => (v.id === editingVehicle.id ? editingVehicle : v)));
      setEditingVehicle(null);
    }
  };

  // Handle delete vehicle
  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this vehicle?')) {
      setVehicles(vehicles.filter((v) => v.id !== id));
    }
  };

  // Handle add new vehicle
  const handleAddVehicle = () => {
    const newVehicle: Vehicle = {
      id: Math.max(...vehicles.map((v) => v.id), 0) + 1,
      name: `Vehicle ${vehicles.length + 1}`,
      plateNumber: `NEW-${String(vehicles.length + 1).padStart(3, '0')}`,
      vignetteExpiry: new Date().toISOString().split('T')[0],
      insuranceExpiry: new Date().toISOString().split('T')[0],
      inspectionExpiry: new Date().toISOString().split('T')[0],
    };
    setEditingVehicle(newVehicle);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">🚗 Vehicle Expiration Monitor</h1>
              <p className="text-slate-500 mt-1">Track vignettes, insurance, and technical inspections</p>
            </div>
            <button
              onClick={handleAddVehicle}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <span>➕</span> Add Vehicle
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Vehicles</p>
                <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
              </div>
              <div className="text-4xl">🚗</div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Expired</p>
                <p className="text-3xl font-bold text-red-600">{stats.expired}</p>
              </div>
              <div className="text-4xl">⚠️</div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Urgent (≤7 days)</p>
                <p className="text-3xl font-bold text-orange-600">{stats.urgent}</p>
              </div>
              <div className="text-4xl">🔥</div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Expiring Soon (≤30 days)</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.soon}</p>
              </div>
              <div className="text-4xl">📅</div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <input
            type="text"
            placeholder="Search by name or plate number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="ok">OK</option>
            <option value="soon">Expiring Soon</option>
            <option value="urgent">Urgent</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        {/* Vehicles Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredVehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Vehicle Header */}
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{vehicle.name}</h3>
                  <p className="text-sm text-slate-500">{vehicle.plateNumber}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingVehicle(vehicle)}
                    className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(vehicle.id)}
                    className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {/* Expiration Items */}
              <div className="p-6 space-y-4">
                {getExpirationItems(vehicle).map((item) => {
                  const days = getDaysUntil(item.date);
                  const status = getStatus(days);

                  return (
                    <div
                      key={item.type}
                      className={`flex items-center justify-between p-3 rounded-lg ${status.bgColor}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{item.icon}</span>
                        <div>
                          <p className={`font-medium ${item.color}`}>{item.label}</p>
                          <p className="text-sm text-slate-600">{formatDate(item.date)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${status.color} ${status.bgColor}`}>
                          {status.status}
                        </span>
                        <p className={`text-sm mt-1 ${days < 0 ? 'text-red-600' : status.color}`}>
                          {days < 0 ? `${Math.abs(days)} days ago` : `${days} days left`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {filteredVehicles.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500 text-lg">No vehicles found matching your criteria.</p>
          </div>
        )}
      </main>

      {/* Edit Modal */}
      {editingVehicle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">
                {vehicles.find((v) => v.id === editingVehicle.id) ? 'Edit Vehicle' : 'Add Vehicle'}
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vehicle Name</label>
                <input
                  type="text"
                  value={editingVehicle.name}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Plate Number</label>
                <input
                  type="text"
                  value={editingVehicle.plateNumber}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, plateNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vignette Expiry</label>
                <input
                  type="date"
                  value={editingVehicle.vignetteExpiry}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, vignetteExpiry: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Insurance Expiry</label>
                <input
                  type="date"
                  value={editingVehicle.insuranceExpiry}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, insuranceExpiry: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Inspection Expiry</label>
                <input
                  type="date"
                  value={editingVehicle.inspectionExpiry}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, inspectionExpiry: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="p-6 border-t border-slate-200 flex gap-3">
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => setEditingVehicle(null)}
                className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-slate-500 text-sm">
            Vehicle Expiration Monitor • Track your fleet's compliance status
          </p>
        </div>
      </footer>
    </div>
  );
}
