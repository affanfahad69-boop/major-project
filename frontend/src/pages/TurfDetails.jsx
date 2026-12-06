import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { api, fileUrl } from '../api';
import { useAuth } from '../context/AuthContext';
import Reviews from '../components/Reviews';

const methods = [
  ['upi', 'UPI'],
  ['card', 'Debit / Credit card'],
  ['cash', 'Pay at venue'],
];

export default function TurfDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const today = new Date().toLocaleDateString('en-CA');
  const [turf, setTurf] = useState(null);
  const [images, setImages] = useState([]);
  const [date, setDate] = useState(searchParams.get('date') || today);
  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState(null);
  const [method, setMethod] = useState('upi');
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadSlots() {
    try {
      const rows = await api(`/slots?turf_id=${id}&date=${date}`);
      setSlots(rows);
      const t = searchParams.get('time');
      if (t) {
        const match = rows.find((s) => s.status === 'available' && s.start_time.startsWith(t));
        if (match) setSelected(match);
      }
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
  // Refresh the slot list every 5 seconds so booked slots update live
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const rows = await api(`/slots?turf_id=${id}&date=${date}`);
        setSlots(rows);
        setSelected((cur) =>
          cur && rows.find((s) => s.id === cur.id && s.status === 'available') ? cur : null
        );
      } catch (err) {
        // ignore temporary network errors
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [id, date]);
  async function handleBook() {
    setMessage('');
    setError('');
    if (!user) return navigate('/login');
    if (user.role !== 'customer') return setError('Only customers can book turfs');
    setPaying(true);
    try {
      // Demo payment: a short wait to look like a payment being processed
      if (method !== 'cash') await new Promise((r) => setTimeout(r, 1500));
      const data = await api('/bookings', {
        method: 'POST',
        body: { slot_id: selected.id, payment_method: method },
      });
      setMessage(`${data.message} Transaction ID: ${data.transactionId}`);
      setSelected(null);
    } catch (err) {
      setError(err.message);
    }
    setPaying(false);
    loadSlots();
  }

  if (!turf) return <div className="min-h-screen bg-[#0b0c0f] text-white p-6">{error || 'Loading...'}</div>;

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1600px] mx-auto p-6 md:px-12 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h1 className="text-4xl font-bold">{turf.name}</h1>
          <p className="text-gray-400 mt-1">{turf.sport} · {turf.city}</p>
          {turf.address && <p className="text-gray-400 text-sm">{turf.address}</p>}
          {turf.facilities && <p className="mt-3 text-[#f7b731] text-sm">{turf.facilities}</p>}
          {turf.description && <p className="mt-3 text-gray-300">{turf.description}</p>}

          {images.length > 0 && (
            <div className="flex gap-3 overflow-x-auto mt-6">
              {images.map((img) => (
                <img key={img.id} src={fileUrl(img.image_path)} alt={turf.name} className="h-48 rounded-xl object-cover" />
              ))}
            </div>
          )}

          <h2 className="text-xl font-bold mt-8 mb-3">Choose a date</h2>
          <input
            type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)}
            className="p-3 rounded-lg bg-[#1d2025] text-white"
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
                      ? 'border-[#2a2d33] bg-[#101216] text-gray-500 line-through cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#f7b731] text-black border-[#f7b731] font-semibold'
                      : 'bg-[#15171b] border-[#2a2d33]'
                  }`}
                >
                  {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                  <div className="text-xs">{s.status === 'booked' ? 'Booked' : isBooked ? 'Unavailable' : `₹${s.price}`}</div>
                </button>
              );
            })}
          </div>
        <Reviews turfId={id} />
        </div>

        <aside className="bg-[#15171b] border border-[#2a2d33] rounded-2xl p-6 h-fit">
          <h2 className="text-xl font-bold mb-4">Booking summary</h2>
          <p className="text-gray-400">Turf: <span className="text-white">{turf.name}</span></p>
          <p className="text-gray-400">Date: <span className="text-white">{date}</span></p>
          <p className="text-gray-400">
            Slot: <span className="text-white">{selected ? `${selected.start_time.slice(0, 5)} - ${selected.end_time.slice(0, 5)}` : 'Not selected'}</span>
          </p>
          <p className="text-lg font-bold mt-4">Total: <span className="text-[#f7b731]">₹{selected ? selected.price : 0}</span></p>

          <h3 className="font-bold mt-6 mb-2">Payment method</h3>
          <div className="space-y-2">
            {methods.map(([value, label]) => (
              <label
                key={value}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${method === value ? 'border-[#f7b731]' : 'border-[#2a2d33]'}`}
              >
                <input type="radio" name="method" checked={method === value} onChange={() => setMethod(value)} />
                {label}
              </label>
            ))}
          </div>
          <p className="text-gray-500 text-xs mt-2">Demo payment: no real money is charged and no card details are collected.</p>

          {message && <p className="bg-green-900/40 text-green-300 rounded-lg p-3 mt-4 text-sm break-words">{message}</p>}
          {error && <p className="bg-red-900/40 text-red-300 rounded-lg p-3 mt-4 text-sm">{error}</p>}
          <button
            disabled={!selected || paying} onClick={handleBook}
            className="w-full mt-5 p-3 rounded-full bg-[#f7b731] text-black font-semibold disabled:opacity-40"
          >
            {paying ? 'Processing payment...' : method === 'cash' ? 'Confirm booking' : `Pay ₹${selected ? selected.price : 0} & Confirm`}
          </button>
        </aside>
      </div>
    </div>
  );
}