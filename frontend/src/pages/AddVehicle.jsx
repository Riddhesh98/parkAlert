import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import { apiAddVehicle } from '../lib/auth'

const VEHICLE_NUMBER_EXAMPLE = 'GJ01AB1234'

function validateVehicleNumber(value) {
  // Simple “looks-like” check; accepts common Indian formats without being overly strict.
  const v = String(value || '').trim().toUpperCase()
  if (!v) return 'Vehicle number is required.'
  if (v.length < 6) return 'Vehicle number looks too short.'
  if (!/^[A-Z0-9-]+$/.test(v)) return 'Use only letters and numbers (and optional -).'
  return ''
}

export default function AddVehicle() {
  const [form, setForm] = useState({
    vehicleNumber: '',
    vehicleType: 'Car',
    vehicleModel: '',
    vehicleColor: '',
  })

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGeneratingQr, setIsGeneratingQr] = useState(false)

  const [addedVehicle, setAddedVehicle] = useState(null)
  const [qrDataUrl, setQrDataUrl] = useState('')

  const normalizedVehicleNumber = useMemo(() => String(form.vehicleNumber || '').trim().toUpperCase(), [form.vehicleNumber])

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function onAddVehicle(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const vehicleNumberError = validateVehicleNumber(normalizedVehicleNumber)
    if (vehicleNumberError) {
      setError(vehicleNumberError)
      return
    }
    if (!form.vehicleModel.trim()) {
      setError('Vehicle model is required.')
      return
    }
    if (!form.vehicleColor.trim()) {
      setError('Vehicle color is required.')
      return
    }

    setIsSubmitting(true)
    try {
      const resp = await apiAddVehicle({
        vehicleNumber: normalizedVehicleNumber,
        vehicleType: form.vehicleType,
        vehicleModel: form.vehicleModel.trim(),
        vehicleColor: form.vehicleColor.trim(),
      })

      const vehicle = resp?.vehicle
      if (!vehicle?.id) throw new Error('Vehicle saved but no vehicle id returned.')

      setAddedVehicle({
        id: vehicle.id,
        vehicleNumber: vehicle.vehicleNumber,
        vehicleType: vehicle.vehicleType,
        vehicleModel: vehicle.vehicleModel,
        vehicleColor: vehicle.vehicleColor,
        qrCode: vehicle.qrCode,
      })
      setQrDataUrl('')
      setSuccess('Vehicle added successfully. You can now generate your QR code sticker.')
    } catch (err) {
      setError(err?.message || 'Failed to add vehicle.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function onGenerateQr() {
    if (!addedVehicle) return
    setError('')
    setSuccess('')
    setIsGeneratingQr(true)
    try {
      const payloadString =
        typeof addedVehicle.qrCode === 'string' && addedVehicle.qrCode.trim()
          ? addedVehicle.qrCode
          : JSON.stringify({
              vehicleId: addedVehicle.id,
              vehicleNumber: addedVehicle.vehicleNumber,
              vehicleType: addedVehicle.vehicleType,
            })

      const dataUrl = await QRCode.toDataURL(payloadString, {
        width: 512,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
        errorCorrectionLevel: 'M',
      })

      setQrDataUrl(dataUrl)
      setSuccess('QR code generated successfully.')
    } catch (err) {
      setError(err?.message || 'Failed to generate QR code.')
    } finally {
      setIsGeneratingQr(false)
    }
  }

  function onDownloadQr() {
    if (!qrDataUrl || !addedVehicle) return
    const a = document.createElement('a')
    a.href = qrDataUrl
    a.download = `ParkAlert-${addedVehicle.vehicleNumber}-QR.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold">
            <span className="mr-2">←</span> Back to Home
          </Link>
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
            <span className="inline-flex h-2 w-2 rounded-full bg-blue-600" />
            <Link to="/dashboard" className="hover:text-blue-700 font-semibold">
              Owner Dashboard
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Form Card */}
          <div className="lg:col-span-3 bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Add Vehicle</h1>
                <p className="text-gray-600 mt-2">Register your vehicle to generate a QR code sticker.</p>
              </div>
              <div className="hidden sm:flex h-12 w-12 rounded-xl bg-blue-50 items-center justify-center">
                <svg className="h-6 w-6 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M5 7l1 12h12l1-12" />
                  <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M9 7V5a3 3 0 016 0v2" />
                </svg>
              </div>
            </div>

            {error ? (
              <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700 text-sm">
                {error}
              </div>
            ) : null}
            {success ? (
              <div className="mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-800 text-sm">
                {success}
              </div>
            ) : null}

            <form className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={onAddVehicle}>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="vehicleNumber">
                  Vehicle Number
                </label>
                <input
                  id="vehicleNumber"
                  value={form.vehicleNumber}
                  onChange={(e) => setField('vehicleNumber', e.target.value)}
                  placeholder={`Example: ${VEHICLE_NUMBER_EXAMPLE}`}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  required
                />
                <div className="mt-1 text-xs text-gray-500">We’ll encode this into your QR code.</div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="vehicleType">
                  Vehicle Type
                </label>
                <select
                  id="vehicleType"
                  value={form.vehicleType}
                  onChange={(e) => setField('vehicleType', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="Car">Car</option>
                  <option value="Bike">Bike</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="vehicleColor">
                  Vehicle Color
                </label>
                <input
                  id="vehicleColor"
                  value={form.vehicleColor}
                  onChange={(e) => setField('vehicleColor', e.target.value)}
                  placeholder="e.g., White"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="vehicleModel">
                  Vehicle Model
                </label>
                <input
                  id="vehicleModel"
                  value={form.vehicleModel}
                  onChange={(e) => setField('vehicleModel', e.target.value)}
                  placeholder="e.g., Honda City"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  required
                />
              </div>

              <div className="sm:col-span-2 mt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 rounded-lg bg-blue-600 text-white font-semibold py-2.5 hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                >
                  {isSubmitting ? 'Adding...' : 'Add Vehicle'}
                </button>

                <button
                  type="button"
                  onClick={onGenerateQr}
                  disabled={!addedVehicle || isGeneratingQr}
                  className="flex-1 rounded-lg bg-white text-blue-700 font-semibold py-2.5 border border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
                >
                  {isGeneratingQr ? 'Generating...' : 'Generate QR Code'}
                </button>
              </div>
            </form>
          </div>

          {/* QR + Details Card */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-xl font-bold text-gray-900">Vehicle & QR</h2>
            <p className="text-gray-600 mt-2 text-sm">After adding a vehicle, generate and download your sticker QR.</p>

            {!addedVehicle ? (
              <div className="mt-6 rounded-xl border border-dashed border-gray-300 p-6 text-sm text-gray-600">
                Add your vehicle details to unlock QR generation.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-gray-200 p-4">
                  <div className="text-sm text-gray-500">Vehicle Number</div>
                  <div className="font-semibold text-gray-900">{addedVehicle.vehicleNumber}</div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-gray-500">Type</div>
                      <div className="font-semibold text-gray-900">{addedVehicle.vehicleType}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Color</div>
                      <div className="font-semibold text-gray-900">{addedVehicle.vehicleColor}</div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-gray-500">Model</div>
                      <div className="font-semibold text-gray-900">{addedVehicle.vehicleModel}</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-semibold text-gray-900">QR Code</div>
                    <span className="text-xs text-gray-500">Encodes vehicleId + number + type</span>
                  </div>

                  {qrDataUrl ? (
                    <div className="mt-4 flex flex-col items-center">
                      <img
                        src={qrDataUrl}
                        alt="Vehicle QR Code"
                        className="w-56 h-56 rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={onDownloadQr}
                        className="mt-4 w-full rounded-lg bg-blue-600 text-white font-semibold py-2.5 hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
                      >
                        Download QR Code
                      </button>
                      <div className="mt-2 text-xs text-gray-500 text-center">
                        Print this and place it on your vehicle.
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-lg bg-gray-50 border border-gray-200 p-4 text-sm text-gray-600">
                      Click <span className="font-semibold">Generate QR Code</span> to create your sticker.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}


