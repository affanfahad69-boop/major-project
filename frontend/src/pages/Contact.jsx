import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

export default function Contact() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-2xl mx-auto p-6 text-center">
        <h1 className="text-4xl mb-4">Contact <span className="text-[#f7b731]">Us</span></h1>
        <p className="text-gray-300 mb-8">
          Have a problem with a booking or a turf? Send a complaint and the admin will review it.
        </p>
        {user?.role === 'customer' ? (
          <Link to="/complaints" className="px-8 py-3 rounded-full bg-[#f7b731] text-black font-bold">Send a complaint</Link>
        ) : (
          <Link to="/login" className="px-8 py-3 rounded-full bg-[#f7b731] text-black font-bold">Login to send a complaint</Link>
        )}
      </div>
    </div>
  );
}