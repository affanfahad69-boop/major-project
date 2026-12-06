import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';

const features = [
  ['Instant Booking', 'In just a few clicks', 'M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z'],
  ['No Double Booking', 'Booked slots lock instantly', 'M9 12l2 2 4-4m5 2a9 9 0 11-18 0 9 9 0 0118 0z'],
  ['Verified Turfs', 'Every listing approved by admin', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z'],
  ['Easy Support', 'Send complaints online', 'M7 8h10M7 12h6m-9 8l3-3h11a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v13z'],
];

function App() {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [sport, setSport] = useState('');

  function handleSearch() {
    const query = new URLSearchParams();
    if (city) query.set('city', city);
    if (sport) query.set('sport', sport);
    navigate(`/turfs?${query.toString()}`);
  }

  return (
    <div className="min-h-screen bg-[#080b08] text-white">
      <Navbar />

      <section
        className="relative border-b border-white/10"
        style={{
          backgroundImage:
            "linear-gradient(90deg, #080b08 35%, rgba(8,11,8,0.45) 100%), url('/hero.png'), radial-gradient(ellipse at 80% 60%, #1c3d12 0%, #080b08 70%)",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 py-24 md:py-32">
          <div className="w-20 h-1 bg-lime-400 mb-6" />
          <p className="text-lime-400 font-semibold tracking-widest mb-4">YOUR GAME. YOUR TURF.</p>
          <h2 className="text-5xl md:text-7xl font-extrabold italic leading-tight">
            FIND. BOOK.
            <span className="block text-lime-400">PLAY.</span>
          </h2>
          <p className="text-gray-300 mt-6 text-lg max-w-md">
            Book sports turfs near you and play with your friends, anytime.
          </p>
          <Link to="/turfs" className="inline-block mt-8 bg-lime-400 text-black px-8 py-4 rounded-full font-bold">
            Book a Turf &rarr;
          </Link>
        </div>
      </section>

      <section className="bg-white/5 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map(([title, text, path]) => (
            <div key={title} className="flex items-center gap-3">
              <svg className="w-8 h-8 text-lime-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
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

      <section className="max-w-6xl mx-auto px-6 py-12 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-3xl p-8">
          <div className="w-14 h-1 bg-lime-400 mb-4" />
          <h3 className="text-3xl font-bold italic">Book Your Turf</h3>
          <p className="text-gray-400 mt-1 mb-6">Choose a city and sport to see available turfs.</p>
          <div className="flex flex-col md:flex-row gap-3">
            <input
              className="flex-1 bg-transparent border border-white/20 p-4 rounded-xl outline-none focus:border-lime-400"
              placeholder="Enter your city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <select
              className="bg-[#151a15] border border-white/20 p-4 rounded-xl"
              value={sport}
              onChange={(e) => setSport(e.target.value)}
            >
              <option value="">All Sports</option>
              <option>Football</option>
              <option>Cricket</option>
              <option>Badminton</option>
            </select>
          </div>
          <button onClick={handleSearch} className="w-full mt-4 bg-lime-400 text-black py-4 rounded-xl font-bold">
            Check Availability &rarr;
          </button>
        </div>

        <div
          className="rounded-3xl border border-white/10 p-8 flex flex-col justify-end min-h-[260px]"
          style={{ backgroundImage: 'linear-gradient(to top, rgba(8,11,8,0.95), rgba(8,11,8,0.2)), radial-gradient(ellipse at 70% 30%, #2a5a18 0%, #0c140c 75%)' }}
        >
          <div className="w-14 h-1 bg-lime-400 mb-3" />
          <h3 className="text-2xl font-bold italic">Premium Turf<br /><span className="text-lime-400">Best Experience</span></h3>
          <Link to="/about" className="mt-4 underline underline-offset-4">Know More &rarr;</Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <h3 className="text-3xl font-bold mb-8">
          Explore <span className="text-lime-400">Sports</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {['Football', 'Cricket', 'Badminton'].map((s) => (
            <Link
              key={s}
              to={`/turfs?sport=${s}`}
              className="border border-white/10 bg-white/5 p-8 rounded-2xl hover:border-lime-400 transition block"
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

export default App;