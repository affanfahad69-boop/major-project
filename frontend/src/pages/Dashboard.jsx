import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import OwnerDashboard from './OwnerDashboard';

export default function Dashboard() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'owner') return <OwnerDashboard />;
  if (user.role === 'customer') return <Navigate to="/turfs" />;

  return (
    <div className="min-h-screen bg-[#080b08] text-white">
      <Navbar />
      <div className="p-6 text-center">
        <h1 className="text-3xl font-bold">Admin panel</h1>
        <p className="text-gray-400 mt-2">Coming in the next step.</p>
      </div>
    </div>
  );
}