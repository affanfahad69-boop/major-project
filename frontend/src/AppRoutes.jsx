import { Routes, Route } from 'react-router-dom';
import Home from './App.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Turfs from './pages/Turfs.jsx';
import TurfDetails from './pages/TurfDetails.jsx';
import MyBookings from './pages/MyBookings.jsx';
import Complaints from './pages/Complaints.jsx';
import AdminComplaints from './pages/AdminComplaints.jsx';
import OwnerManage from './pages/OwnerManage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/turfs" element={<Turfs />} />
      <Route path="/turfs/:id" element={<TurfDetails />} />
      <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/owner/manage" element={<OwnerManage />} />
      <Route path="/complaints" element={<Complaints />} />
      <Route path="/admin/complaints" element={<AdminComplaints />} />
    </Routes>
  );
}