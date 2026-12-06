import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export default function OwnerEarnings() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) api('/bookings/owner/earnings').then(setRows).catch((e) => setError(e.message));
  }, []);

  if (!user || user.role !== 'owner') return <Navigate to="/login" />;

  const sum = (key) => rows.reduce((total, r) => total + Number(r[key]), 0);

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1600px] mx-auto p-6 md:px-12">
        <h1 className="text-3xl mb-6">My <span className="text-[#f7b731]">Earnings</span></h1>
        {error && <p className="text-red-300 mb-4">{error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[['Total earned', sum('paid')], ['Pay at venue (pending)', sum('pending')], ['Refunded', sum('refunded')]].map(([label, value]) => (
            <div key={label} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-5">
              <div className="text-gray-400 text-sm">{label}</div>
              <div className="text-3xl font-bold text-[#f7b731]">{money(value)}</div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          {rows.length === 0 && <p className="text-gray-400">No turfs yet.</p>}
          {rows.map((r) => (
            <div key={r.id} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-bold text-lg">{r.name}</div>
                <div className="text-gray-400 text-sm">{r.bookings} confirmed bookings</div>
              </div>
              <div className="flex gap-8 text-sm">
                <div><div className="text-gray-400">Earned</div><div className="text-[#f7b731] font-semibold">{money(r.paid)}</div></div>
                <div><div className="text-gray-400">Pending</div><div className="text-yellow-300 font-semibold">{money(r.pending)}</div></div>
                <div><div className="text-gray-400">Refunded</div><div className="text-red-300 font-semibold">{money(r.refunded)}</div></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}