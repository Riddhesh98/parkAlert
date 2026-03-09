import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiScanQR } from '../lib/auth';

export default function VehicleDetails() {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchDetails() {
      try {
        const data = await apiScanQR(id);
        if (data.vehicle && data.owner) {
          setVehicle(data.vehicle);
          setOwner(data.owner);
        } else {
          setError('Invalid data received from server');
        }
      } catch (err) {
        setError(err?.message || 'Error fetching vehicle details');
      } finally {
        setLoading(false);
      }
    }
    
    if (id) {
      fetchDetails();
    }
  }, [id]);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-extrabold text-gray-900">Scanned Vehicle</h1>
          <Link to="/scan" className="text-blue-600 hover:text-blue-800 font-semibold">
            Scan Another
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            <div className="animate-pulse space-y-4">
              <div className="h-4 w-40 bg-gray-200 rounded" />
              <div className="h-32 w-full bg-gray-200 rounded-xl" />
              <div className="h-32 w-full bg-gray-200 rounded-xl" />
            </div>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl shadow-sm border border-red-200 p-8 text-center">
            <div className="text-xl font-bold text-red-700 bg-red-50 p-4 rounded-xl border border-red-100">{error}</div>
            <p className="mt-4 text-gray-600">The QR code scanned might not be valid or the vehicle was deleted.</p>
            <Link to="/" className="mt-6 inline-block text-blue-600 font-semibold">Go Home</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Owner Section */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
              <div className="bg-blue-600 px-6 py-4">
                <h2 className="text-xl font-bold text-white tracking-wide">Owner Details</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Name</div>
                    <div className="text-lg font-bold text-gray-900">{owner.name}</div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Phone</div>
                    <a href={`tel:${owner.phone}`} className="text-lg font-bold text-blue-600 hover:text-blue-800">
                      {owner.phone}
                    </a>
                  </div>
                  {(owner.guardianName || owner.guardianPhone) && (
                    <div className="md:col-span-2 pt-4 border-t border-gray-100 mt-2">
                       <div className="mb-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                            Emergency Contact
                          </span>
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Guardian Name</div>
                            <div className="text-lg font-bold text-gray-900">{owner.guardianName}</div>
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Guardian Phone</div>
                            <a href={`tel:${owner.guardianPhone}`} className="text-lg font-bold text-indigo-600 hover:text-indigo-800">
                              {owner.guardianPhone}
                            </a>
                          </div>
                       </div>
                    </div>
                  )}
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-100 flex gap-4">
                  <a href={`tel:${owner.phone}`} className="flex-1 bg-green-500 text-white text-center font-bold py-3 rounded-xl shadow-md hover:bg-green-600 transition-colors">
                    Call Owner
                  </a>
                  {owner.guardianPhone && (
                     <a href={`tel:${owner.guardianPhone}`} className="flex-1 bg-orange-500 text-white text-center font-bold py-3 rounded-xl shadow-md hover:bg-orange-600 transition-colors">
                       Call Guardian
                     </a>
                  )}
                </div>
              </div>
            </div>

            {/* Vehicle Section */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
               <div className="bg-gray-800 px-6 py-4">
                <h2 className="text-xl font-bold text-white tracking-wide">Vehicle Info</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">License Plate</div>
                    <div className="text-2xl font-black text-gray-900 px-4 py-2 bg-yellow-100 inline-block border-2 border-yellow-400 rounded-lg">
                      {vehicle.vehicleNumber}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Type</div>
                    <div className="text-lg font-bold text-gray-900">{vehicle.vehicleType}</div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Color</div>
                    <div className="text-lg font-bold text-gray-900">{vehicle.vehicleColor}</div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Model</div>
                    <div className="text-lg font-bold text-gray-900">{vehicle.vehicleModel}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
