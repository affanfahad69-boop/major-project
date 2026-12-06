import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }) =>
  `py-2 border-b-2 ${isActive ? 'text-[#f7b731] border-[#f7b731]' : 'border-transparent text-white hover:text-[#f7b731]'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-6 md:px-12 py-4 border-b border-white/10 bg-[#0b0c0f] text-white">
      <Link to="/" className="flex items-center gap-3">
        <svg className="w-10 h-10 text-[#f7b731]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="9" />
          <path strokeLinejoin="round" d="M12 7l4 3-1.5 5h-5L8 10l4-3z" />
        </svg>
        <div>
          <div className="text-2xl font-extrabold italic leading-none">Turf<span className="text-[#f7b731]">Spot</span></div>
          <div className="text-[11px] text-gray-400 tracking-wide mt-1">Find &bull; Book &bull; Play</div>
        </div>
      </Link>

      <nav className="flex flex-wrap items-center gap-6 text-sm font-medium">
        <NavLink to="/" end className={linkClass}>Home</NavLink>
        <NavLink to="/turfs" className={linkClass}>Book Turf</NavLink>
        {(!user || user.role === 'customer') && <NavLink to="/my-bookings" className={linkClass}>My Bookings</NavLink>}
        {user?.role === 'customer' && <NavLink to="/complaints" className={linkClass}>Complaints</NavLink>}
        {user?.role === 'owner' && <NavLink to="/dashboard" className={linkClass}>My Dashboard</NavLink>}
                {user?.role === 'owner' && <NavLink to="/owner/earnings" className={linkClass}>Earnings</NavLink>}
        {user?.role === 'admin' && <NavLink to="/dashboard" className={linkClass}>Admin Panel</NavLink>}
                {user?.role === 'admin' && <NavLink to="/admin/payments" className={linkClass}>Payments</NavLink>}
        <NavLink to="/about" className={linkClass}>About</NavLink>
        <NavLink to="/contact" className={linkClass}>Contact</NavLink>
      </nav>

      <div className="flex items-center gap-3 text-sm font-semibold">
        {user ? (
          <>
            <span className="text-gray-300">{user.name}</span>
            <button onClick={handleLogout} className="px-5 py-2 rounded-full border border-[#f7b731] text-[#f7b731]">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="px-5 py-2 rounded-full border border-[#f7b731] text-[#f7b731]">Login</Link>
            <Link to="/register" className="px-5 py-2 rounded-full bg-[#f7b731] text-black">Sign Up</Link>
          </>
        )}
      </div>
    </header>
  );
}