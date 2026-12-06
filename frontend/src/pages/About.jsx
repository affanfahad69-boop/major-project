import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const roles = [
  ['Customer', 'Search turfs by city and sport, check live slot availability, book online and view booking history.'],
  ['Turf Owner', 'List turfs, upload photos, set prices, manage slots and see who booked.'],
  ['Admin', 'Approve turf listings, manage users, monitor bookings and resolve complaints.'],
];

export default function About() {
  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white">
      <Navbar />
      <div className="max-w-[1300px] mx-auto p-6">
        <h1 className="text-4xl font-bold mb-4">About <span className="text-[#f7b731]">TurfSpot</span></h1>
        <p className="text-gray-300 mb-8">
          TurfSpot is a multi-vendor sports turf booking platform. Turf owners list their grounds,
          and customers compare prices and facilities, check availability and book online.
          Once a slot is booked, it becomes unavailable to everyone else, so double booking is not possible.
        </p>

        <div className="grid gap-5 md:grid-cols-3">
          {roles.map(([title, text]) => (
            <div key={title} className="bg-[#15171b] border border-[#2a2d33] rounded-2xl p-6">
              <h2 className="text-xl font-bold text-[#f7b731] mb-2">{title}</h2>
              <p className="text-gray-300 text-sm">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link to="/turfs" className="px-6 py-3 rounded-lg bg-[#f7b731] text-black font-semibold">Explore Turfs</Link>
        </div>
      </div>
    </div>
  );
}