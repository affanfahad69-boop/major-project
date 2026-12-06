import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AdminComplaints() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      setList(await api('/complaints'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { if (user) load(); }, []);

  async function resolve(id) {
    try {
      await api(`/complaints/${id}/resolve`, { method: 'PUT' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user || user.role !== 'admin') return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1100px] mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Customer <span className="text-[#f7b731]">Complaints</span></h1>
        {error && <p className="text-red-300 mb-4">{error}</p>}
        {list.length === 0 && <p className="text-gray-400">No complaints.</p>}
        <div className="space-y-3">
          {list.map((c) => (
            <div key={c.id} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4">
              <div className="flex justify-between items-center gap-3">
                <span className="font-bold">{c.subject}</span>
                <span className={c.status === 'resolved' ? 'text-green-400' : 'text-yellow-300'}>{c.status}</span>
              </div>
              <div className="text-gray-400 text-sm">From: {c.customer_name} ({c.customer_email})</div>
              {c.turf_name && <div className="text-gray-400 text-sm">Turf: {c.turf_name}</div>}
              <p className="text-gray-300 text-sm mt-2">{c.message}</p>
              {c.status === 'open' && (
                <button onClick={() => resolve(c.id)} className="mt-3 px-4 py-2 rounded-lg bg-[#f7b731] text-black text-sm font-semibold">Mark resolved</button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}