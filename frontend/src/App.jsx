import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { getToken } from './lib/auth'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import AddVehicle from './pages/AddVehicle'
import MyVehiclesDashboard from './pages/MyVehiclesDashboard'
import Scan from './pages/Scan'
import VehicleDetails from './pages/VehicleDetails'

export default function App() {
  const [hasToken, setHasToken] = useState(!!getToken())

  // We add an interval or listener to check if token exists, because 
  // localStorage changes aren't reactive across different components by default.
  // A simple interval covers login/logout perfectly.
  useEffect(() => {
    const interval = setInterval(() => {
      setHasToken(!!getToken())
    }, 500)
    return () => clearInterval(interval)
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={hasToken ? <Landing /> : <Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/add-vehicle" element={<AddVehicle />} />
        <Route path="/dashboard" element={<MyVehiclesDashboard />} />
        <Route path="/scan" element={<Scan />} />
        <Route path="/vehicle/:id" element={<VehicleDetails />} />
      </Routes>
    </BrowserRouter>
  )
}
