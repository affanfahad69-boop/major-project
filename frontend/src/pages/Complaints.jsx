import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const input = 'w-full p-3 rounded-lg bg-[#1d2025] text-white outline-none focus:ring-2 focus:ring-[#f7b731]';

export default function Complaints() {
  const { user } = useAuth();
  const [turfs, setTurfs] = useState([]);
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ subject: '', message: '', turf_id: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function load() {
    try {
      setList(await api('/complaints/mine'));
      setTurfs(await api('/turfs'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { if (user) load(); }, []);

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const data = await api('/complaints', { method: 'POST', body: form });
      setMsg(data.message);
      setForm({ subject: '', message: '', turf_id: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1100px] mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Send a <span className="text-[#f7b731]">Complaint</span></h1>

        <form onSubmit={submit} className="bg-[#15171b] border border-[#2a2d33] rounded-2xl p-6 flex flex-col gap-3 mb-8">
          <select className={input} value={form.turf_id} onChange={(e) => setForm({ ...form, turf_id: e.target.value })}>
            <option value="">Not about a specific turf</option>
            {turfs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <input className={input} placeholder="Subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <textarea className={input} rows={4} placeholder="Describe the problem" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          {msg && <p className="bg-green-900/40 text-green-300 rounded-lg p-3 text-sm">{msg}</p>}
          {error && <p className="bg-red-900/40 text-red-300 rounded-lg p-3 text-sm">{error}</p>}
          <button className="p-3 rounded-lg bg-[#f7b731] text-black font-semibold">Send complaint</button>
        </form>

        <h2 className="text-xl font-bold mb-3">Your complaints</h2>
        {list.length === 0 && <p className="text-gray-400">No complaints sent yet.</p>}
        <div className="space-y-3">
          {list.map((c) => (
            <div key={c.id} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4">
              <div className="flex justify-between">
                <span className="font-bold">{c.subject}</span>
                <span className={c.status === 'resolved' ? 'text-green-400' : 'text-yellow-300'}>{c.status}</span>
              </div>
              {c.turf_name && <div className="text-gray-400 text-sm">Turf: {c.turf_name}</div>}
              <p className="text-gray-300 text-sm mt-1">{c.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}