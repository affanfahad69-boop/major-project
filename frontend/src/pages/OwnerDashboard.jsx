import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api, API_URL } from '../api';

const input = 'p-3 rounded-lg bg-[#1d2025] text-white outline-none focus:ring-2 focus:ring-[#f7b731]';
const emptyTurf = { name: '', sport: 'Football', city: '', address: '', description: '', facilities: '', price_per_hour: '' };

export default function OwnerDashboard() {
  const today = new Date().toLocaleDateString('en-CA');
  const [tab, setTab] = useState('turfs');
  const [turfs, setTurfs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [turfForm, setTurfForm] = useState(emptyTurf);
  const [slotForm, setSlotForm] = useState({ turf_id: '', slot_date: today, start_hour: 6, end_hour: 22 });

  async function load() {
    try {
      setTurfs(await api('/turfs/mine'));
      setBookings(await api('/bookings/owner'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  function show(ok, text) {
    setMsg(ok ? text : '');
    setError(ok ? '' : text);
  }

  async function addTurf(e) {
    e.preventDefault();
    try {
      const data = await api('/turfs', { method: 'POST', body: turfForm });
      show(true, data.message);
      setTurfForm(emptyTurf);
      load();
    } catch (err) {
      show(false, err.message);
    }
  }

  async function generateSlots(e) {
    e.preventDefault();
    try {
      const data = await api('/slots/generate', {
        method: 'POST',
        body: {
          turf_id: Number(slotForm.turf_id),
          slot_date: slotForm.slot_date,
          start_hour: Number(slotForm.start_hour),
          end_hour: Number(slotForm.end_hour),
        },
      });
      show(true, data.message);
    } catch (err) {
      show(false, err.message);
    }
  }

  async function uploadPhoto(turfId, file) {
    if (!file) return;
    const form = new FormData();
    form.append('image', file);
    try {
      const res = await fetch(`${API_URL}/turf-images/${turfId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: form,
      });
      const data = await res.json();
      show(res.ok, data.message);
    } catch (err) {
      show(false, 'Upload failed');
    }
  }

  const approved = turfs.filter((t) => t.status === 'approved').length;
  const confirmed = bookings.filter((b) => b.status === 'confirmed').length;
  const tabBtn = (name, label) => (
    <button
      onClick={() => { setTab(name); setMsg(''); setError(''); }}
      className={`px-5 py-2 rounded-lg font-semibold ${tab === name ? 'bg-[#f7b731] text-black' : 'bg-[#15171b] border border-[#2a2d33]'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1600px] mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Owner <span className="text-[#f7b731]">Dashboard</span></h1>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {[['Total turfs', turfs.length], ['Approved turfs', approved], ['Confirmed bookings', confirmed]].map(([label, value]) => (
            <div key={label} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4">
              <div className="text-gray-400 text-sm">{label}</div>
              <div className="text-3xl font-bold text-[#f7b731]">{value}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          {tabBtn('turfs', 'My Turfs')}
          {tabBtn('slots', 'Create Slots')}
          {tabBtn('bookings', 'Bookings')}
        </div>

        {msg && <p className="bg-green-900/40 text-green-300 rounded-lg p-3 mb-4 text-sm">{msg}</p>}
        {error && <p className="bg-red-900/40 text-red-300 rounded-lg p-3 mb-4 text-sm">{error}</p>}

        {tab === 'turfs' && (
          <div className="grid gap-8 lg:grid-cols-2">
            <form onSubmit={addTurf} className="bg-[#15171b] border border-[#2a2d33] rounded-2xl p-6 flex flex-col gap-3">
              <h2 className="text-xl font-bold">Add a new turf</h2>
              <input className={input} placeholder="Turf name" required value={turfForm.name} onChange={(e) => setTurfForm({ ...turfForm, name: e.target.value })} />
              <select className={input} value={turfForm.sport} onChange={(e) => setTurfForm({ ...turfForm, sport: e.target.value })}>
                <option>Football</option>
                <option>Cricket</option>
                <option>Badminton</option>
              </select>
              <input className={input} placeholder="City" required value={turfForm.city} onChange={(e) => setTurfForm({ ...turfForm, city: e.target.value })} />
              <input className={input} placeholder="Address" value={turfForm.address} onChange={(e) => setTurfForm({ ...turfForm, address: e.target.value })} />
              <input className={input} placeholder="Facilities (e.g. Floodlights, Parking)" value={turfForm.facilities} onChange={(e) => setTurfForm({ ...turfForm, facilities: e.target.value })} />
              <textarea className={input} placeholder="Description" rows={3} value={turfForm.description} onChange={(e) => setTurfForm({ ...turfForm, description: e.target.value })} />
              <input className={input} type="number" placeholder="Price per hour (₹)" required value={turfForm.price_per_hour} onChange={(e) => setTurfForm({ ...turfForm, price_per_hour: e.target.value })} />
              <button className="p-3 rounded-lg bg-[#f7b731] text-black font-semibold">Add turf</button>
              <p className="text-gray-400 text-xs">New turfs are visible to customers only after admin approval.</p>
            </form>

            <div className="space-y-3">
              <h2 className="text-xl font-bold">Your turfs</h2>
              {turfs.length === 0 && <p className="text-gray-400">No turfs added yet.</p>}
              {turfs.map((t) => (
                <div key={t.id} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold">{t.name}</div>
                      <div className="text-gray-400 text-sm">{t.sport} · {t.city} · ₹{t.price_per_hour}/hr</div>
                    </div>
                    <span className={t.status === 'approved' ? 'text-green-400' : t.status === 'pending' ? 'text-yellow-300' : 'text-red-300'}>
                      {t.status}
                    </span>
                  </div>
                  <label className="inline-block mt-3 px-3 py-1 rounded-lg border border-[#f7b731] text-[#f7b731] text-sm cursor-pointer">
                    Upload photo
                    <input
                      type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
                      onChange={(e) => { uploadPhoto(t.id, e.target.files[0]); e.target.value = ''; }}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'slots' && (
          <form onSubmit={generateSlots} className="bg-[#15171b] border border-[#2a2d33] rounded-2xl p-6 flex flex-col gap-3 max-w-md">
            <h2 className="text-xl font-bold">Create hourly slots</h2>
            <select className={input} required value={slotForm.turf_id} onChange={(e) => setSlotForm({ ...slotForm, turf_id: e.target.value })}>
              <option value="">Select turf</option>
              {turfs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <input className={input} type="date" min={today} required value={slotForm.slot_date} onChange={(e) => setSlotForm({ ...slotForm, slot_date: e.target.value })} />
            <div className="flex gap-3">
              <label className="flex-1 text-sm text-gray-400">Opens at (hour, 0-23)
                <input className={`${input} w-full mt-1`} type="number" min="0" max="23" value={slotForm.start_hour} onChange={(e) => setSlotForm({ ...slotForm, start_hour: e.target.value })} />
              </label>
              <label className="flex-1 text-sm text-gray-400">Closes at (hour, 1-24)
                <input className={`${input} w-full mt-1`} type="number" min="1" max="24" value={slotForm.end_hour} onChange={(e) => setSlotForm({ ...slotForm, end_hour: e.target.value })} />
              </label>
            </div>
            <button className="p-3 rounded-lg bg-[#f7b731] text-black font-semibold">Create slots</button>
            <p className="text-gray-400 text-xs">Example: 6 to 22 creates 16 slots, from 6 AM to 10 PM. The turf price is used for each slot.</p>
          </form>
        )}

        {tab === 'bookings' && (
          <div className="space-y-3">
            {bookings.length === 0 && <p className="text-gray-400">No bookings yet.</p>}
            {bookings.map((b) => (
              <div key={b.id} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold">{b.turf_name}</div>
                  <div className="text-gray-400 text-sm">{b.slot_date} · {b.start_time.slice(0, 5)} - {b.end_time.slice(0, 5)}</div>
                  <div className="text-gray-400 text-sm">{b.customer_name} · {b.customer_phone || 'no phone'}</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[#f7b731] font-semibold">₹{b.amount}</span>
                  {b.payment_method && <span className="text-gray-400 text-sm">{b.payment_method.toUpperCase()} · {b.payment_status}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}