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
import Contact from './pages/Contact.jsx'
import About from './pages/About.jsx';
import AdminPayments from './pages/AdminPayments.jsx';
import OwnerEarnings from './pages/OwnerEarnings.jsx';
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
      <Route path="/contact" element={<Contact />} />
      <Route path="/about" element={<About />} />
            <Route path="/admin/payments" element={<AdminPayments />} />
      <Route path="/owner/earnings" element={<OwnerEarnings />} />
      <Route path="/owner/manage" element={<OwnerManage />} />
      <Route path="/complaints" element={<Complaints />} />
      <Route path="/admin/complaints" element={<AdminComplaints />} />
    </Routes>
  );
}