import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { api, fileUrl } from '../api';

export default function Turfs() {
  const [turfs, setTurfs] = useState([]);
   const [searchParams] = useSearchParams();
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [sport, setSport] = useState(searchParams.get('sport') || '');
  const [error, setError] = useState('');

  async function load() {
    try {
      const query = new URLSearchParams();
      if (city) query.set('city', city);
      if (sport) query.set('sport', sport);
      setTurfs(await api(`/turfs?${query.toString()}`));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1600px] mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Explore <span className="text-[#f7b731]">Turfs</span></h1>

        <div className="flex flex-wrap gap-3 mb-8">
          <input
            placeholder="Search by city" value={city} onChange={(e) => setCity(e.target.value)}
            className="flex-1 min-w-[200px] p-3 rounded-lg bg-[#1d2025] outline-none"
          />
          <select value={sport} onChange={(e) => setSport(e.target.value)} className="p-3 rounded-lg bg-[#1d2025]">
            <option value="">All Sports</option>
            <option>Football</option>
            <option>Cricket</option>
            <option>Badminton</option>
          </select>
          <button onClick={load} className="px-6 py-3 rounded-lg bg-[#f7b731] text-black font-semibold">Search</button>
        </div>

        {error && <p className="text-red-300 mb-4">{error}</p>}
        {turfs.length === 0 && !error && <p className="text-gray-400">No turfs found.</p>}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {turfs.map((t) => (
            <div key={t.id} className="bg-[#15171b] border border-[#2a2d33] rounded-2xl p-5">
                            {t.image && <img src={fileUrl(t.image)} alt={t.name} className="w-full h-40 object-cover rounded-xl mb-3" />}
              <span className="text-xs bg-[#f7b731] text-black font-semibold px-3 py-1 rounded-full">{t.sport}</span>
              <h2 className="text-xl font-bold mt-3">{t.name}</h2>
              {t.review_count > 0 && <p className="text-[#f7b731] text-sm">&#9733; {t.rating} <span className="text-gray-400">({t.review_count})</span></p>}
              <p className="text-gray-400 text-sm mb-4">{t.city}</p>
              <div className="flex items-center justify-between">
                <span className="text-[#f7b731] font-semibold">₹{t.price_per_hour} / hr</span>
                <Link to={`/turfs/${t.id}`} className="px-4 py-2 rounded-lg border border-[#f7b731] text-[#f7b731]">View & Book</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}