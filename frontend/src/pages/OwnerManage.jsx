import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const input = 'p-3 rounded-lg bg-[#1d2025] text-white outline-none focus:ring-2 focus:ring-[#f7b731]';

export default function OwnerManage() {
  const { user } = useAuth();
  const today = new Date().toLocaleDateString('en-CA');
  const [turfs, setTurfs] = useState([]);
  const [turfId, setTurfId] = useState('');
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [prices, setPrices] = useState({});
  const [newPrice, setNewPrice] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) api('/turfs/mine').then(setTurfs).catch((e) => setError(e.message));
  }, []);

  async function loadSlots() {
    if (!turfId) return setSlots([]);
    try {
      const rows = await api(`/slots/owner?turf_id=${turfId}&date=${date}`);
      setSlots(rows);
      setPrices(Object.fromEntries(rows.map((s) => [s.id, s.price])));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { loadSlots(); }, [turfId, date]);

  async function run(action, okText) {
    setMsg('');
    setError('');
    try {
      await action();
      setMsg(okText);
    } catch (e) {
      setError(e.message);
    }
    loadSlots();
  }

  const turf = turfs.find((t) => String(t.id) === String(turfId));

  function updateTurfPrice() {
    run(async () => {
      await api(`/turfs/${turfId}`, { method: 'PUT', body: { ...turf, price_per_hour: Number(newPrice) } });
      setTurfs(await api('/turfs/mine'));
      setNewPrice('');
    }, 'Turf price updated (used for new slots)');
  }

  if (!user || user.role !== 'owner') return <Navigate to="/login" />;

  const statusColor = { available: 'text-green-400', booked: 'text-yellow-300', blocked: 'text-red-300' };

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1300px] mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Manage <span className="text-[#f7b731]">Slots & Pricing</span></h1>

        {msg && <p className="bg-green-900/40 text-green-300 rounded-lg p-3 mb-4 text-sm">{msg}</p>}
        {error && <p className="bg-red-900/40 text-red-300 rounded-lg p-3 mb-4 text-sm">{error}</p>}

        <div className="flex flex-wrap gap-3 mb-6">
          <select className={input} value={turfId} onChange={(e) => setTurfId(e.target.value)}>
            <option value="">Select turf</option>
            {turfs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <input className={input} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        {turf && (
          <div className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4 mb-6 flex flex-wrap items-center gap-3">
            <span>Current turf price: <span className="text-[#f7b731] font-semibold">₹{turf.price_per_hour}/hr</span></span>
            <input className={`${input} w-32`} type="number" placeholder="New price" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
            <button onClick={updateTurfPrice} disabled={!newPrice} className="px-4 py-2 rounded-lg bg-[#f7b731] text-black font-semibold disabled:opacity-40">Update</button>
          </div>
        )}

        {turfId && slots.length === 0 && <p className="text-gray-400">No slots for this date. Create them from the dashboard.</p>}

        <div className="space-y-3">
          {slots.map((s) => (
            <div key={s.id} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold">{s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}</div>
                <div className={`text-sm ${statusColor[s.status]}`}>{s.status}</div>
              </div>
              {s.status === 'booked' ? (
                <span className="text-gray-400 text-sm">₹{s.price} (booked, cannot be changed)</span>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {s.status === 'available' && (
                    <>
                      <input
                        className={`${input} w-28`} type="number" value={prices[s.id] ?? ''}
                        onChange={(e) => setPrices({ ...prices, [s.id]: e.target.value })}
                      />
                      <button
                        onClick={() => run(() => api(`/slots/${s.id}/price`, { method: 'PUT', body: { price: prices[s.id] } }), 'Price updated')}
                        className="px-3 py-2 rounded-lg border border-[#f7b731] text-[#f7b731] text-sm"
                      >Save price</button>
                    </>
                  )}
                  <button
                    onClick={() => run(() => api(`/slots/${s.id}/block`, { method: 'PUT', body: { blocked: s.status === 'available' } }), s.status === 'available' ? 'Slot blocked' : 'Slot unblocked')}
                    className="px-3 py-2 rounded-lg border border-yellow-300 text-yellow-300 text-sm"
                  >{s.status === 'available' ? 'Block' : 'Unblock'}</button>
                  <button
                    onClick={() => run(() => api(`/slots/${s.id}`, { method: 'DELETE' }), 'Slot deleted')}
                    className="px-3 py-2 rounded-lg border border-red-400 text-red-300 text-sm"
                  >Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}