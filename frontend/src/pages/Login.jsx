import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0c0f] flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-[#15171b] border border-[#2a2d33] rounded-2xl p-8">
        <h1 className="text-3xl font-bold text-white mb-1">Welcome back</h1>
        <p className="text-gray-400 mb-6">Login to TurfSpot</p>
        {error && <p className="bg-red-900/40 text-red-300 rounded-lg p-3 mb-4 text-sm">{error}</p>}
        <input
          type="email" placeholder="Email" required
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full mb-3 p-3 rounded-lg bg-[#1d2025] text-white outline-none focus:ring-2 focus:ring-[#f7b731]"
        />
        <input
          type="password" placeholder="Password" required
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full mb-5 p-3 rounded-lg bg-[#1d2025] text-white outline-none focus:ring-2 focus:ring-[#f7b731]"
        />
        <button className="w-full p-3 rounded-lg bg-[#f7b731] text-black font-semibold">Login</button>
        <p className="text-gray-400 text-sm mt-5 text-center">
          New here? <Link to="/register" className="text-[#f7b731]">Create an account</Link>
        </p>
      </form>
    </div>
  );
}