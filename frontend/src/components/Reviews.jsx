import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Reviews({ turfId }) {
  const { user } = useAuth();
  const [data, setData] = useState({ average: 0, count: 0, reviews: [] });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = () => api(`/reviews/${turfId}`).then(setData).catch(() => {});
  useEffect(() => { load(); }, [turfId]);

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const res = await api('/reviews', { method: 'POST', body: { turf_id: Number(turfId), rating, comment } });
      setMsg(res.message);
      setComment('');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mt-10">
      <h2 className="text-xl font-bold mb-1">Reviews</h2>
      <p className="text-gray-400 mb-4">
        {data.count > 0 ? `\u2605 ${data.average} / 5 \u00b7 ${data.count} review${data.count > 1 ? 's' : ''}` : 'No reviews yet.'}
      </p>

      {user?.role === 'customer' && (
        <form onSubmit={submit} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4 mb-5">
          <div className="flex gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}
                className={`text-3xl ${n <= rating ? 'text-[#f7b731]' : 'text-gray-600'}`}
              >{'\u2605'}</button>
            ))}
          </div>
          <textarea
            rows={2} maxLength={500} placeholder="Write a short review (optional)" value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#1d2025] text-white outline-none"
          />
          {msg && <p className="text-green-300 text-sm mt-2">{msg}</p>}
          {error && <p className="text-red-300 text-sm mt-2">{error}</p>}
          <button disabled={!rating} className="mt-3 px-5 py-2 rounded-full bg-[#f7b731] text-black font-semibold disabled:opacity-40">
            Submit review
          </button>
        </form>
      )}

      <div className="space-y-3">
        {data.reviews.map((r) => (
          <div key={r.id} className="bg-[#15171b] border border-[#2a2d33] rounded-xl p-4">
            <div className="flex justify-between">
              <span className="font-semibold">{r.customer_name}</span>
              <span className="text-[#f7b731]">{'\u2605'.repeat(r.rating)}<span className="text-gray-600">{'\u2605'.repeat(5 - r.rating)}</span></span>
            </div>
            {r.comment && <p className="text-gray-300 text-sm mt-1">{r.comment}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}