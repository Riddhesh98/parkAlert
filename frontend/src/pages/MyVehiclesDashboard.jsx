import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import QRCode from 'qrcode'
import { apiDeleteVehicle, apiGetMyVehicles, apiUpdateVehicle, clearToken } from '../lib/auth'

function classNames(...v) {
  return v.filter(Boolean).join(' ')
}

function ProfileIcon() {
  return (
    <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
      U
    </div>
  )
}

function NavButton({ active, children, ...props }) {
  return (
    <Link
      {...props}
      className={classNames(
        'block rounded-lg px-3 py-2 font-semibold transition-colors',
        active ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700',
      )}
    >
      {children}
    </Link>
  )
}

export default function MyVehiclesDashboard() {
  const navigate = useNavigate()
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [qrMap, setQrMap] = useState({}) // vehicleId -> dataUrl
  const [qrLoadingId, setQrLoadingId] = useState('')

  const [detailsVehicle, setDetailsVehicle] = useState(null)
  const [editVehicle, setEditVehicle] = useState(null)
  const [editForm, setEditForm] = useState({
    vehicleNumber: '',
    vehicleType: 'Car',
    vehicleModel: '',
    vehicleColor: '',
  })
  const [actionLoadingId, setActionLoadingId] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')

  const totalVehicles = vehicles.length
  const totalComplaints = 0

  const vehiclesById = useMemo(() => {
    const m = new Map()
    vehicles.forEach((v) => m.set(String(v.id), v))
    return m
  }, [vehicles])

  async function loadVehicles() {
    setLoading(true)
    setError('')
    try {
      const data = await apiGetMyVehicles()
      setVehicles(Array.isArray(data?.vehicles) ? data.vehicles : [])
    } catch (err) {
      setError(err?.message || 'Failed to load vehicles')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadVehicles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function ensureQr(vehicle) {
    const id = String(vehicle.id)
    if (qrMap[id]) return qrMap[id]

    setQrLoadingId(id)
    try {
      if (vehicle.qrCode && typeof vehicle.qrCode === 'string' && vehicle.qrCode.startsWith('data:image')) {
        setQrMap((prev) => ({ ...prev, [id]: vehicle.qrCode }))
        return vehicle.qrCode
      }

      // If generating on frontend as fallback, try to include available details
      const payloadObj = {
        vehicleId: vehicle.id,
        name: vehicle.owner?.name || '',
        phone: vehicle.owner?.phone || '',
        email: vehicle.owner?.email || ''
      }
      const payloadString = JSON.stringify(payloadObj)
      
      const dataUrl = await QRCode.toDataURL(payloadString, {
        width: 420,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
        errorCorrectionLevel: 'M',
      })

      setQrMap((prev) => ({ ...prev, [id]: dataUrl }))
      return dataUrl
    } finally {
      setQrLoadingId('')
    }
  }

  async function onDownloadQr(vehicle) {
    const dataUrl = await ensureQr(vehicle)
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = `ParkAlert-${vehicle.vehicleNumber}-QR.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  function onViewDetails(vehicle) {
    setDetailsVehicle(vehicle)
    ensureQr(vehicle).catch(() => {})
  }

  function onStartEdit(vehicle) {
    setActionSuccess('')
    setEditVehicle(vehicle)
    setEditForm({
      vehicleNumber: vehicle.vehicleNumber || '',
      vehicleType: vehicle.vehicleType || 'Car',
      vehicleModel: vehicle.vehicleModel || '',
      vehicleColor: vehicle.vehicleColor || '',
    })
  }

  async function onSaveEdit() {
    if (!editVehicle) return
    setError('')
    setActionSuccess('')
    setActionLoadingId(String(editVehicle.id))
    try {
      const resp = await apiUpdateVehicle(editVehicle.id, editForm)
      const updated = resp?.vehicle
      if (!updated?.id) throw new Error('Update succeeded but response was missing vehicle')
      setVehicles((prev) => prev.map((v) => (String(v.id) === String(updated.id) ? updated : v)))
      setEditVehicle(null)
      setActionSuccess('Vehicle updated.')
      setQrMap((prev) => {
        const copy = { ...prev }
        delete copy[String(updated.id)]
        return copy
      })
    } catch (err) {
      setError(err?.message || 'Failed to update vehicle')
    } finally {
      setActionLoadingId('')
    }
  }

  async function onDelete(vehicle) {
    const ok = window.confirm(`Delete vehicle ${vehicle.vehicleNumber}?`)
    if (!ok) return
    setError('')
    setActionSuccess('')
    setActionLoadingId(String(vehicle.id))
    try {
      await apiDeleteVehicle(vehicle.id)
      setVehicles((prev) => prev.filter((v) => String(v.id) !== String(vehicle.id)))
      setActionSuccess('Vehicle deleted.')
      setDetailsVehicle((cur) => (cur && String(cur.id) === String(vehicle.id) ? null : cur))
      setEditVehicle((cur) => (cur && String(cur.id) === String(vehicle.id) ? null : cur))
      setQrMap((prev) => {
        const copy = { ...prev }
        delete copy[String(vehicle.id)]
        return copy
      })
    } catch (err) {
      setError(err?.message || 'Failed to delete vehicle')
    } finally {
      setActionLoadingId('')
    }
  }

  function onLogout() {
    clearToken()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top navbar */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
              P
            </div>
            <div className="text-xl font-extrabold text-gray-900">ParkAlert</div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-sm text-gray-600">Owner</div>
            <ProfileIcon />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
              <div className="text-xs font-bold text-gray-500 tracking-wider px-2 pb-2">NAVIGATION</div>
              <nav className="space-y-1">
                <NavButton to="/dashboard" active>
                  Dashboard
                </NavButton>
                <NavButton to="/add-vehicle">Add Vehicle</NavButton>
                <NavButton to="/dashboard">My Vehicles</NavButton>
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full text-left rounded-lg px-3 py-2 font-semibold text-gray-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                >
                  Logout
                </button>
              </nav>
              <div className="mt-4 rounded-xl bg-blue-50 border border-blue-100 p-4">
                <div className="text-sm font-bold text-blue-900">Quick tip</div>
                <div className="text-sm text-blue-800 mt-1">
                  Download and print your QR stickers, then place them on your windshield.
                </div>
              </div>
            </div>

            <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
              <div className="text-xs font-bold text-gray-500 tracking-wider pb-2">SHORTCUTS</div>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/add-vehicle"
                  className="rounded-xl border border-blue-200 bg-white p-3 hover:bg-blue-50 transition-colors"
                >
                  <div className="text-sm font-bold text-blue-700">Add</div>
                  <div className="text-xs text-gray-600">New vehicle</div>
                </Link>
                <a
                  href="/"
                  className="rounded-xl border border-gray-200 bg-white p-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="text-sm font-bold text-gray-900">Home</div>
                  <div className="text-xs text-gray-600">Landing page</div>
                </a>
              </div>
            </div>
          </aside>

          {/* Main */}
          <main className="lg:col-span-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm text-gray-600">
                  <Link to="/" className="hover:text-blue-700">
                    Home
                  </Link>{' '}
                  / Dashboard
                </div>
                <h1 className="mt-1 text-3xl font-extrabold text-gray-900">My Vehicles</h1>
                <p className="text-gray-600 mt-2">Manage your registered vehicles and QR stickers.</p>
              </div>
              <Link
                to="/add-vehicle"
                className="hidden sm:inline-flex rounded-lg bg-blue-600 text-white font-semibold px-4 py-2.5 hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
              >
                + Add Vehicle
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
                <div className="text-sm text-gray-600">Total Vehicles Registered</div>
                <div className="mt-1 text-3xl font-extrabold text-gray-900">{totalVehicles}</div>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
                <div className="text-sm text-gray-600">Total Complaints Received (optional)</div>
                <div className="mt-1 text-3xl font-extrabold text-gray-900">{totalComplaints}</div>
              </div>
            </div>

            {error ? (
              <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700 text-sm">
                {error}
              </div>
            ) : null}
            {actionSuccess ? (
              <div className="mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-800 text-sm">
                {actionSuccess}
              </div>
            ) : null}

            {/* Vehicles grid */}
            <div className="mt-6">
              {loading ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                  <div className="animate-pulse space-y-4">
                    <div className="h-4 w-40 bg-gray-200 rounded" />
                    <div className="h-28 w-full bg-gray-200 rounded-xl" />
                    <div className="h-28 w-full bg-gray-200 rounded-xl" />
                  </div>
                </div>
              ) : vehicles.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
                  <div className="text-xl font-bold text-gray-900">No vehicles registered yet</div>
                  <div className="text-gray-600 mt-2">Add your first vehicle to generate a QR code sticker.</div>
                  <Link
                    to="/add-vehicle"
                    className="inline-flex mt-6 rounded-lg bg-blue-600 text-white font-semibold px-5 py-2.5 hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
                  >
                    Add Vehicle
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vehicles.map((v) => {
                    const isBusy = actionLoadingId === String(v.id)
                    return (
                      <div
                        key={v.id}
                        className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs text-gray-500 font-bold tracking-wider">VEHICLE</div>
                            <div className="mt-1 text-xl font-extrabold text-gray-900">{v.vehicleNumber}</div>
                            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                              <div>
                                <div className="text-gray-500">Type</div>
                                <div className="font-semibold text-gray-900">{v.vehicleType}</div>
                              </div>
                              <div>
                                <div className="text-gray-500">Color</div>
                                <div className="font-semibold text-gray-900">{v.vehicleColor}</div>
                              </div>
                              <div className="col-span-2">
                                <div className="text-gray-500">Model</div>
                                <div className="font-semibold text-gray-900">{v.vehicleModel}</div>
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0">
                            <div className="h-24 w-24 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center">
                              {qrMap[String(v.id)] ? (
                                <img
                                  src={qrMap[String(v.id)]}
                                  alt="QR"
                                  className="h-20 w-20 rounded-lg"
                                />
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => ensureQr(v)}
                                  className="text-xs font-semibold text-blue-700 hover:text-blue-800"
                                  disabled={qrLoadingId === String(v.id)}
                                >
                                  {qrLoadingId === String(v.id) ? 'Loading...' : 'Load QR'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => onDownloadQr(v)}
                            className="rounded-lg bg-blue-600 text-white font-semibold py-2 hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                            disabled={isBusy}
                          >
                            Download QR
                          </button>
                          <button
                            type="button"
                            onClick={() => onViewDetails(v)}
                            className="rounded-lg bg-white text-blue-700 font-semibold py-2 border border-blue-200 hover:bg-blue-50 transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                            disabled={isBusy}
                          >
                            View Details
                          </button>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => onStartEdit(v)}
                            className="rounded-lg bg-white text-gray-800 font-semibold py-2 border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                            disabled={isBusy}
                          >
                            Edit Vehicle
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(v)}
                            className="rounded-lg bg-white text-red-700 font-semibold py-2 border border-red-200 hover:bg-red-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                            disabled={isBusy}
                          >
                            {isBusy ? 'Deleting...' : 'Delete Vehicle'}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Details modal */}
      {detailsVehicle ? (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-gray-200 p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-gray-500 font-bold tracking-wider">DETAILS</div>
                <div className="mt-1 text-2xl font-extrabold text-gray-900">{detailsVehicle.vehicleNumber}</div>
              </div>
              <button
                type="button"
                onClick={() => setDetailsVehicle(null)}
                className="rounded-lg px-3 py-1.5 text-gray-700 hover:bg-gray-100 font-semibold"
              >
                Close
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-gray-200 p-3">
                <div className="text-gray-500">Type</div>
                <div className="font-semibold text-gray-900">{detailsVehicle.vehicleType}</div>
              </div>
              <div className="rounded-xl border border-gray-200 p-3">
                <div className="text-gray-500">Color</div>
                <div className="font-semibold text-gray-900">{detailsVehicle.vehicleColor}</div>
              </div>
              <div className="col-span-2 rounded-xl border border-gray-200 p-3">
                <div className="text-gray-500">Model</div>
                <div className="font-semibold text-gray-900">{detailsVehicle.vehicleModel}</div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-gray-200 p-4">
              <div className="font-semibold text-gray-900">QR Code</div>
              <div className="mt-3 flex items-center justify-center">
                {qrMap[String(detailsVehicle.id)] ? (
                  <img
                    src={qrMap[String(detailsVehicle.id)]}
                    alt="QR Code"
                    className="h-56 w-56 rounded-xl border border-gray-200"
                  />
                ) : (
                  <div className="h-56 w-56 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center text-sm text-gray-600">
                    Loading...
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDownloadQr(detailsVehicle)}
                className="mt-4 w-full rounded-lg bg-blue-600 text-white font-semibold py-2.5 hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
              >
                Download QR
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Edit modal */}
      {editVehicle ? (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-gray-200 p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-gray-500 font-bold tracking-wider">EDIT</div>
                <div className="mt-1 text-2xl font-extrabold text-gray-900">{editVehicle.vehicleNumber}</div>
              </div>
              <button
                type="button"
                onClick={() => setEditVehicle(null)}
                className="rounded-lg px-3 py-1.5 text-gray-700 hover:bg-gray-100 font-semibold"
              >
                Close
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Vehicle Number</label>
                <input
                  value={editForm.vehicleNumber}
                  onChange={(e) => setEditForm((p) => ({ ...p, vehicleNumber: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Vehicle Type</label>
                <select
                  value={editForm.vehicleType}
                  onChange={(e) => setEditForm((p) => ({ ...p, vehicleType: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="Car">Car</option>
                  <option value="Bike">Bike</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Vehicle Color</label>
                <input
                  value={editForm.vehicleColor}
                  onChange={(e) => setEditForm((p) => ({ ...p, vehicleColor: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Vehicle Model</label>
                <input
                  value={editForm.vehicleModel}
                  onChange={(e) => setEditForm((p) => ({ ...p, vehicleModel: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onSaveEdit}
                disabled={actionLoadingId === String(editVehicle.id)}
                className="flex-1 rounded-lg bg-blue-600 text-white font-semibold py-2.5 hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {actionLoadingId === String(editVehicle.id) ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditVehicle(null)}
                className="flex-1 rounded-lg bg-white text-gray-800 font-semibold py-2.5 border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}


