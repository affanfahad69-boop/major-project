import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import OwnerDashboard from './OwnerDashboard';
import AdminDashboard from './AdminDashboard';

export default function Dashboard() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'owner') return <OwnerDashboard />;
  if (user.role === 'admin') return <AdminDashboard />;
  return <Navigate to="/turfs" />;
}