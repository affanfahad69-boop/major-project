import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'customer' });
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
  }

  const input = 'w-full mb-3 p-3 rounded-lg bg-[#142014] text-white outline-none focus:ring-2 focus:ring-[#a6ff00]';

  return (
    <div className="min-h-screen bg-[#080b08] flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-[#0f150f] border border-[#1d2a1d] rounded-2xl p-8">
        <h1 className="text-3xl font-bold text-white mb-1">Create account</h1>
        <p className="text-gray-400 mb-6">Join TurfSpot</p>
        {error && <p className="bg-red-900/40 text-red-300 rounded-lg p-3 mb-4 text-sm">{error}</p>}
        <input className={input} placeholder="Full name" required
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className={input} type="email" placeholder="Email" required
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className={input} placeholder="Phone"
          value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input className={input} type="password" placeholder="Password" required
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select className={input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="customer">I want to book turfs (Customer)</option>
          <option value="owner">I own a turf (Turf Owner)</option>
        </select>
        <button className="w-full p-3 mt-2 rounded-lg bg-[#a6ff00] text-black font-semibold">Register</button>
        <p className="text-gray-400 text-sm mt-5 text-center">
          Already have an account? <Link to="/login" className="text-[#a6ff00]">Login</Link>
        </p>
      </form>
    </div>
  );
}