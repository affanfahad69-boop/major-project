import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function TurfDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  const [turf, setTurf] = useState(null);
  const [images, setImages] = useState([]);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadSlots() {
    try {
      setSlots(await api(`/slots?turf_id=${id}&date=${date}`));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    api(`/turfs/${id}`).then(setTurf).catch((err) => setError(err.message));
        api(`/turf-images/${id}`).then(setImages).catch(() => {});
  }, [id]);
    

  useEffect(() => {
    setSelected(null);
    loadSlots();
  }, [id, date]);

  async function handleBook() {
    setMessage('');
    setError('');
    if (!user) return navigate('/login');
    if (user.role !== 'customer') return setError('Only customers can book turfs');
    try {
      await api('/bookings', { method: 'POST', body: { slot_id: selected.id } });
      setMessage('Booking confirmed!');
      setSelected(null);
    } catch (err) {
      setError(err.message);
    }
    loadSlots();
  }

  if (!turf) return <div className="min-h-screen bg-[#080b08] text-white p-6">{error || 'Loading...'}</div>;

  return (
    <div className="min-h-screen bg-[#080b08] text-white">
      <Navbar />
      <div className="max-w-5xl mx-auto p-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h1 className="text-4xl font-bold">{turf.name}</h1>
          <p className="text-gray-400 mt-1">{turf.sport} · {turf.city}</p>
          {turf.address && <p className="text-gray-400 text-sm">{turf.address}</p>}
          {turf.facilities && <p className="mt-3 text-[#a6ff00] text-sm">{turf.facilities}</p>}
          {turf.description && <p className="mt-3 text-gray-300">{turf.description}</p>}
          {images.length > 0 && (
            <div className="flex gap-3 overflow-x-auto mt-6">
              {images.map((img) => (
                <img key={img.id} src={`http://localhost:5000${img.image_path}`} alt={turf.name} className="h-48 rounded-xl object-cover" />
              ))}
            </div>
          )}
          <h2 className="text-xl font-bold mt-8 mb-3">Choose a date</h2>
          <input
            type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)}
            className="p-3 rounded-lg bg-[#142014] text-white"
          />

          <h2 className="text-xl font-bold mt-8 mb-3">Choose a slot</h2>
          {slots.length === 0 && <p className="text-gray-400">No slots for this date.</p>}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {slots.map((s) => {
              const isBooked = s.status !== 'available';
              const isSelected = selected?.id === s.id;
              return (
                <button
                  key={s.id} disabled={isBooked} onClick={() => setSelected(s)}
                  className={`p-3 rounded-lg border text-sm ${
                    isBooked
                      ? 'border-[#1d2a1d] bg-[#0b0f0b] text-gray-500 line-through cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#a6ff00] text-black border-[#a6ff00] font-semibold'
                      : 'bg-[#0f150f] border-[#1d2a1d]'
                  }`}
                >
                  {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                  <div className="text-xs">{s.status === 'booked' ? 'Booked' : isBooked ? 'Unavailable' : 'Available'}</div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="bg-[#0f150f] border border-[#1d2a1d] rounded-2xl p-6 h-fit">
          <h2 className="text-xl font-bold mb-4">Booking summary</h2>
          <p className="text-gray-400">Turf: <span className="text-white">{turf.name}</span></p>
          <p className="text-gray-400">Date: <span className="text-white">{date}</span></p>
          <p className="text-gray-400">
            Slot: <span className="text-white">{selected ? `${selected.start_time.slice(0, 5)} - ${selected.end_time.slice(0, 5)}` : 'Not selected'}</span>
          </p>
          <p className="text-lg font-bold mt-4">Total: <span className="text-[#a6ff00]">₹{selected ? selected.price : 0}</span></p>
          {message && <p className="bg-green-900/40 text-green-300 rounded-lg p-3 mt-4 text-sm">{message}</p>}
          {error && <p className="bg-red-900/40 text-red-300 rounded-lg p-3 mt-4 text-sm">{error}</p>}
          <button
            disabled={!selected} onClick={handleBook}
            className="w-full mt-5 p-3 rounded-lg bg-[#a6ff00] text-black font-semibold disabled:opacity-40"
          >
            Confirm booking
          </button>
        </aside>
      </div>
    </div>
  );
}