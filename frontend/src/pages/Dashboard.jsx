import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-[#080b08] text-white flex items-center justify-center p-4">
      <div className="bg-[#0f150f] border border-[#1d2a1d] rounded-2xl p-8 text-center">
        <h1 className="text-3xl font-bold mb-2">Hello, {user.name}</h1>
        <p className="text-gray-400 mb-6">You are logged in as <span className="text-[#a6ff00]">{user.role}</span></p>
        <button onClick={logout} className="px-6 py-3 rounded-lg bg-[#a6ff00] text-black font-semibold">Logout</button>
      </div>
    </div>
  );
}