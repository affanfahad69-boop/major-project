import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';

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

      <main className="max-w-6xl mx-auto px-6 py-24 text-center">
        <p className="text-lime-400 font-semibold tracking-widest mb-5">
          YOUR GAME. YOUR TURF.
        </p>

        <h2 className="text-5xl md:text-7xl font-bold leading-tight">
          FIND. BOOK.
          <span className="block text-lime-400">PLAY.</span>
        </h2>

        <p className="text-gray-400 mt-6 text-lg">
          Discover and book the best sports turfs near you.
        </p>

        <div className="mt-10 flex flex-col md:flex-row gap-3 max-w-3xl mx-auto bg-white/10 p-3 rounded-xl">
          <input
            className="flex-1 bg-transparent p-3 outline-none text-white"
            placeholder="Enter your location"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

          <select
            className="bg-[#151a15] p-3 rounded-lg text-white"
            value={sport}
            onChange={(e) => setSport(e.target.value)}
          >
            <option value="">All Sports</option>
            <option>Football</option>
            <option>Cricket</option>
            <option>Badminton</option>
          </select>

          <button onClick={handleSearch} className="bg-lime-400 text-black px-7 py-3 rounded-lg font-bold">
            Search Turfs
          </button>
        </div>
      </main>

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