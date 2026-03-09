import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import AddVehicle from './pages/AddVehicle'
import MyVehiclesDashboard from './pages/MyVehiclesDashboard'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/add-vehicle" element={<AddVehicle />} />
        <Route path="/dashboard" element={<MyVehiclesDashboard />} />
      </Routes>
    </BrowserRouter>
  )
}
