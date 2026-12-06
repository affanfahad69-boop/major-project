import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import { api } from './api';


const features = [
  ['Instant Booking', 'In just a few clicks', 'M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z'],
  ['No Double Booking', 'Booked slots lock instantly', 'M9 12l2 2 4-4m5 2a9 9 0 11-18 0 9 9 0 0118 0z'],
  ['Verified Turfs', 'Every listing approved by admin', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z'],
  ['Easy Support', 'Send complaints online', 'M7 8h10M7 12h6m-9 8l3-3h11a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v13z'],
];

const hours = Array.from({ length: 16 }, (_, i) => i + 6);
const label = (h) => `${h % 12 || 12}:00 ${h >= 12 ? 'PM' : 'AM'}`;
const field = 'w-full bg-[#1d2025] border border-white/20 p-4 rounded-xl outline-none focus:border-[#f7b731]';

export default function App() {
  const navigate = useNavigate();
  const today = new Date().toLocaleDateString('en-CA');
  const [turfs, setTurfs] = useState([]);
  const [form, setForm] = useState({ date: today, time: '', turf: '' });

  useEffect(() => { api('/turfs').then(setTurfs).catch(() => {}); }, []);

  function check() {
    if (!form.turf) return navigate('/turfs');
    const q = new URLSearchParams({ date: form.date });
    if (form.time) q.set('time', form.time);
    navigate(`/turfs/${form.turf}?${q.toString()}`);
  }

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />

      <section
                className="border-b border-white/10 min-h-[80vh] flex items-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, #0b0c0f 30%, rgba(11,12,15,0.35) 100%), url('/hero.png'), radial-gradient(ellipse at 80% 60%, #3a2c0a 0%, #0b0c0f 70%)",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
               <div className="w-full max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-32">
          <div className="w-20 h-1 bg-[#f7b731] mb-6" />
                    <h2 className="text-5xl md:text-7xl xl:text-8xl leading-tight">
            Your Game.
            <span className="block text-[#f7b731]">Our Turf.</span>
          </h2>
          <p className="text-gray-300 mt-6 text-lg max-w-md">
            Book sports turfs near you and play with your friends, anytime!
          </p>
          <Link to="/turfs" className="inline-block mt-8 bg-[#f7b731] text-black px-8 py-4 rounded-full font-bold">
            Book a Turf &rarr;
          </Link>
        </div>
      </section>

      <section className="bg-[#101216] border-b border-white/10">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map(([title, text, path]) => (
            <div key={title} className="flex items-center gap-3">
              <svg className="w-9 h-9 text-[#f7b731] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d={path} />
              </svg>
              <div>
                <div className="font-semibold text-sm">{title}</div>
                <div className="text-gray-400 text-xs">{text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-[1600px] mx-auto px-6 md:px-12 py-12 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-[#15171b] border border-white/10 rounded-3xl p-8">
          <div className="w-14 h-1 bg-[#f7b731] mb-4" />
          <h3 className="text-3xl">Book Your Turf</h3>
          <p className="text-gray-400 mt-1 mb-6">Select date, time and turf to get started.</p>
          <div className="grid gap-3 md:grid-cols-3">
            <input
              className={field} type="date" min={today} value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <select className={field} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}>
              <option value="">Select Time</option>
              {hours.map((h) => (
                <option key={h} value={`${String(h).padStart(2, '0')}:00`}>{label(h)}</option>
              ))}
            </select>
            <select className={field} value={form.turf} onChange={(e) => setForm({ ...form, turf: e.target.value })}>
              <option value="">Choose Turf</option>
              {turfs.map((t) => <option key={t.id} value={t.id}>{t.name} - {t.city}</option>)}
            </select>
          </div>
          <button onClick={check} className="w-full mt-4 bg-[#f7b731] text-black py-4 rounded-full font-bold">
            Check Availability &rarr;
          </button>
        </div>

        <div
          className="rounded-3xl border border-white/10 p-8 flex flex-col justify-end min-h-[260px]"
          style={{
            backgroundImage:
              "linear-gradient(to top, rgba(11,12,15,0.95), rgba(11,12,15,0.15)), url('/hero.png'), radial-gradient(ellipse at 70% 30%, #3a2c0a 0%, #15171b 75%)",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="w-14 h-1 bg-[#f7b731] mb-3" />
          <h3 className="text-2xl">Premium Turf<br /><span className="text-[#f7b731]">Best Experience</span></h3>
          <Link to="/about" className="mt-4 underline underline-offset-4">Know More &rarr;</Link>
        </div>
      </section>

      <section className="max-w-[1600px] mx-auto px-6 md:px-12 pb-20">
        <h3 className="text-3xl mb-8">Explore <span className="text-[#f7b731]">Sports</span></h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {['Football', 'Cricket', 'Badminton'].map((s) => (
            <Link
              key={s} to={`/turfs?sport=${s}`}
              className="border border-white/10 bg-[#15171b] p-8 rounded-3xl hover:border-[#f7b731] transition block"
            >
              <h4 className="text-2xl font-bold">{s}</h4>
              <p className="text-gray-400 mt-2">Find the perfect place to play.</p>
            </Link>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 text-center py-6 text-gray-500">
        &copy; 2026 TurfSpot. Find. Book. Play.
      </footer>
    </div>
  );
}