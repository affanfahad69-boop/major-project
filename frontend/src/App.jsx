
function App() {
  return (
    <div className="min-h-screen bg-[#080b08] text-white">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <h1 className="text-2xl font-bold text-lime-400">
          TURFSPOT<span className="text-white">.</span>
        </h1>

        <div className="hidden md:flex gap-8 text-gray-300">
          <a href="#">Home</a>
          <a href="#">Explore Turfs</a>
          <a href="#">About</a>
        </div>

        <button className="bg-lime-400 text-black px-5 py-2 rounded-lg font-semibold">
          Login
        </button>
      </nav>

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
          />

          <select className="bg-[#151a15] p-3 rounded-lg text-white">
            <option>All Sports</option>
            <option>Football</option>
            <option>Cricket</option>
            <option>Badminton</option>
          </select>

          <button className="bg-lime-400 text-black px-7 py-3 rounded-lg font-bold">
            Search Turfs
          </button>
        </div>
      </main>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <h3 className="text-3xl font-bold mb-8">
          Explore <span className="text-lime-400">Sports</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {["Football", "Cricket", "Badminton"].map((sport) => (
            <div
              key={sport}
              className="border border-white/10 bg-white/5 p-8 rounded-2xl hover:border-lime-400 transition"
            >
              <h4 className="text-2xl font-bold">{sport}</h4>
              <p className="text-gray-400 mt-2">
                Find the perfect place to play.
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 text-center py-6 text-gray-500">
        © 2026 TurfSpot. Find. Book. Play.
      </footer>
    </div>
  )
}

export default App
