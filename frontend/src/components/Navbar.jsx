import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#1d2a1d] bg-[#080b08] text-white">
      <Link to="/" className="text-2xl font-bold text-[#a6ff00]">TURFSPOT.</Link>
      <nav className="flex flex-wrap items-center gap-6 text-sm">
        <Link to="/">Home</Link>
        <Link to="/turfs">Explore Turfs</Link>
        {user?.role === 'customer' && <Link to="/my-bookings">My Bookings</Link>}
        {user?.role === 'customer' && <Link to="/complaints">Complaints</Link>}
        {user?.role === 'admin' && <Link to="/dashboard">Admin Panel</Link>}
        {user?.role === 'admin' && <Link to="/admin/complaints">Complaints</Link>}
        {user?.role === 'owner' && <Link to="/dashboard">My Dashboard</Link>}
        {user?.role === 'owner' && <Link to="/owner/manage">Manage Slots</Link>}
      </nav>
      <div className="flex items-center gap-3 text-sm">
        {user ? (
          <>
            <span className="text-gray-300">{user.name}</span>
            <button onClick={handleLogout} className="px-4 py-2 rounded-lg border border-[#a6ff00] text-[#a6ff00]">Logout</button>
          </>
        ) : (
          <Link to="/login" className="px-4 py-2 rounded-lg bg-[#a6ff00] text-black font-semibold">Login</Link>
        )}
      </div>
    </header>
  );
}