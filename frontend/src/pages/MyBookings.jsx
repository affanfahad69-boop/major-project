import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      setBookings(await api('/bookings/mine'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { if (user) load(); }, []);

  async function cancel(id) {
    try {
      await api(`/bookings/${id}/cancel`, { method: 'PUT' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1100px] mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">My <span className="text-[#f7b731]">Bookings</span></h1>
        {error && <p className="text-red-300 mb-4">{error}</p>}
        {bookings.length === 0 && <p className="text-gray-400">No bookings yet.</p>}
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold">{b.turf_name}</div>
                <div className="text-gray-400 text-sm">{b.slot_date} · {b.start_time.slice(0, 5)} - {b.end_time.slice(0, 5)}</div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[#f7b731] font-semibold">₹{b.amount}</span>
                {b.payment_method && <span className="text-gray-400 text-sm">{b.payment_method.toUpperCase()} · {b.payment_status}</span>}
                {b.status === 'confirmed' && (
                  <button onClick={() => cancel(b.id)} className="px-3 py-1 rounded-lg border border-red-400 text-red-300 text-sm">Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}