import { Scanner } from '@yudiel/react-qr-scanner';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Scan() {
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  const handleScan = (result) => {
    if (result && result.length > 0) {
      const qrValue = result[0].rawValue;
      let finalVehicleId = qrValue;
      
      try {
        // The QR code might be a JSON string with user details
        const parsed = JSON.parse(qrValue);
        if (parsed && parsed.vehicleId) {
          finalVehicleId = parsed.vehicleId;
        }
      } catch (e) {
        // Not a JSON string, fallback to treating the raw value as the vehicleId
      }

      if (finalVehicleId?.length > 10) {
        navigate(`/vehicle/${finalVehicleId}`);
      } else {
        setError('Invalid QR Code detected. Are you sure it is a ParkAlert QR?');
      }
    }
  };

  const handleError = (error) => {
    console.error(error);
    setError(error?.message || 'Error accessing camera');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center pt-16 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Scan QR Code</h1>
          <Link to="/" className="text-blue-600 hover:text-blue-700 font-semibold text-sm">
            Close
          </Link>
        </div>
        
        <p className="text-gray-600 mb-6 text-sm">
          Point your camera at a vehicle's ParkAlert QR code sticker to retrieve contact and vehicle details.
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-red-700 text-sm border border-red-200">
            {error}
          </div>
        )}

        <div className="rounded-xl overflow-hidden bg-black aspect-square flex items-center justify-center relative">
          <Scanner 
            onScan={handleScan}
            onError={handleError}
            formats={['qr_code']}
            components={{
              audio: false,
              video: false,
              finder: true
            }}
            styles={{
              container: { width: '100%', height: '100%' }
            }}
          />
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          Make sure the QR code is well-lit and in focus.
        </div>
      </div>
    </div>
  );
}
