import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const statusColor = { paid: 'text-green-400', pending: 'text-yellow-300', refunded: 'text-red-300' };

export default function AdminPayments() {
  const { user } = useAuth();
  const [data, setData] = useState({ payments: [], totals: { paid: 0, pending: 0, refunded: 0 } });
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) api('/admin/payments').then(setData).catch((e) => setError(e.message));
  }, []);

  if (!user || user.role !== 'admin') return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1600px] mx-auto p-6 md:px-12">
        <h1 className="text-3xl mb-6">Payments & <span className="text-[#f7b731]">Revenue</span></h1>
        {error && <p className="text-red-300 mb-4">{error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[['Total revenue (paid)', data.totals.paid], ['Pay at venue (pending)', data.totals.pending], ['Refunded', data.totals.refunded]].map(([label, value]) => (
            <div key={label} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-5">
              <div className="text-gray-400 text-sm">{label}</div>
              <div className="text-3xl font-bold text-[#f7b731]">{money(value)}</div>
            </div>
          ))}
        </div>

        <div className="bg-[#15171b] border border-[#2a2d33] rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-gray-400 border-b border-[#2a2d33]">
              <tr>
                {['Transaction', 'Customer', 'Turf', 'Method', 'Amount', 'Status', 'Date'].map((h) => (
                  <th key={h} className="p-4 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.payments.length === 0 && (
                <tr><td colSpan="7" className="p-4 text-gray-400">No payments yet.</td></tr>
              )}
              {data.payments.map((p) => (
                <tr key={p.id} className="border-b border-[#2a2d33] last:border-0">
                  <td className="p-4">{p.transaction_id}</td>
                  <td className="p-4">{p.customer_name}</td>
                  <td className="p-4">{p.turf_name}</td>
                  <td className="p-4">{p.method.toUpperCase()}</td>
                  <td className="p-4 text-[#f7b731] font-semibold">{money(p.amount)}</td>
                  <td className={`p-4 ${statusColor[p.status]}`}>{p.status}</td>
                  <td className="p-4">{String(p.created_at).slice(0, 16)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}