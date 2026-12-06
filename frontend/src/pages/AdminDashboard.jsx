import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api } from '../api';

export default function AdminDashboard() {
  const [tab, setTab] = useState('turfs');
  const [turfs, setTurfs] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      setTurfs(await api('/admin/turfs'));
      setUsers(await api('/admin/users'));
      setBookings(await api('/admin/bookings'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function setTurfStatus(id, status) {
    try {
      await api(`/admin/turfs/${id}/status`, { method: 'PUT', body: { status } });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function setUserStatus(id, status) {
    try {
      await api(`/admin/users/${id}/status`, { method: 'PUT', body: { status } });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const pending = turfs.filter((t) => t.status === 'pending').length;
  const tabBtn = (name, label) => (
    <button
      onClick={() => setTab(name)}
      className={`px-5 py-2 rounded-lg font-semibold ${tab === name ? 'bg-[#f7b731] text-black' : 'bg-[#15171b] border border-[#2a2d33]'}`}
    >
      {label}
    </button>
  );
  const row = 'bg-[#15171b] border border-[#2a2d33] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3';

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1600px] mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Admin <span className="text-[#f7b731]">Panel</span></h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[['Pending turfs', pending], ['Total turfs', turfs.length], ['Users', users.length], ['Bookings', bookings.length]].map(([label, value]) => (
            <div key={label} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4">
              <div className="text-gray-400 text-sm">{label}</div>
              <div className="text-3xl font-bold text-[#f7b731]">{value}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          {tabBtn('turfs', 'Turf Listings')}
          {tabBtn('users', 'Users')}
          {tabBtn('bookings', 'Bookings')}
        </div>

        {error && <p className="bg-red-900/40 text-red-300 rounded-lg p-3 mb-4 text-sm">{error}</p>}

        {tab === 'turfs' && (
          <div className="space-y-3">
            {turfs.length === 0 && <p className="text-gray-400">No turfs yet.</p>}
            {turfs.map((t) => (
              <div key={t.id} className={row}>
                <div>
                  <div className="font-bold">{t.name}</div>
                  <div className="text-gray-400 text-sm">{t.sport} · {t.city} · ₹{t.price_per_hour}/hr</div>
                  <div className="text-gray-400 text-sm">Owner: {t.owner_name} ({t.owner_email})</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={t.status === 'approved' ? 'text-green-400' : t.status === 'pending' ? 'text-yellow-300' : 'text-red-300'}>{t.status}</span>
                  {t.status !== 'approved' && (
                    <button onClick={() => setTurfStatus(t.id, 'approved')} className="px-3 py-1 rounded-lg bg-[#f7b731] text-black text-sm font-semibold">Approve</button>
                  )}
                  {t.status !== 'rejected' && (
                    <button onClick={() => setTurfStatus(t.id, 'rejected')} className="px-3 py-1 rounded-lg border border-red-400 text-red-300 text-sm">Reject</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-3">
            {users.map((u) => (
              <div key={u.id} className={row}>
                <div>
                  <div className="font-bold">{u.name}</div>
                  <div className="text-gray-400 text-sm">{u.email} · {u.phone || 'no phone'}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[#f7b731] text-sm">{u.role}</span>
                  <span className={u.status === 'active' ? 'text-green-400' : 'text-red-300'}>{u.status}</span>
                  {u.role !== 'admin' && (
                    u.status === 'active'
                      ? <button onClick={() => setUserStatus(u.id, 'blocked')} className="px-3 py-1 rounded-lg border border-red-400 text-red-300 text-sm">Block</button>
                      : <button onClick={() => setUserStatus(u.id, 'active')} className="px-3 py-1 rounded-lg bg-[#f7b731] text-black text-sm font-semibold">Unblock</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'bookings' && (
          <div className="space-y-3">
            {bookings.length === 0 && <p className="text-gray-400">No bookings yet.</p>}
            {bookings.map((b) => (
              <div key={b.id} className={row}>
                <div>
                  <div className="font-bold">{b.turf_name}</div>
                  <div className="text-gray-400 text-sm">{b.slot_date} · {b.start_time.slice(0, 5)} - {b.end_time.slice(0, 5)}</div>
                  <div className="text-gray-400 text-sm">Customer: {b.customer_name}</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[#f7b731] font-semibold">₹{b.amount}</span>
                  <span className={b.status === 'confirmed' ? 'text-green-400' : 'text-gray-500'}>{b.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}