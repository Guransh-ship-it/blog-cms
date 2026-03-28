import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { FiMenu, FiX, FiUser, FiLogOut, FiPlusCircle } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';

export default function Layout({ children }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-xl font-bold text-blue-600">
              BlogCMS
            </Link>
            <nav className="hidden md:flex items-center gap-4 text-sm">
              <Link to="/" className="text-gray-600 hover:text-gray-900">Home</Link>
              {isAuthenticated && (
                <Link to="/create" className="text-gray-600 hover:text-gray-900 flex items-center gap-1">
                  <FiPlusCircle size={16} /> New Post
                </Link>
              )}
            </nav>
          </div>

          <form onSubmit={handleSearch} className="hidden md:flex items-center">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search posts..."
              className="border rounded-l px-3 py-1.5 text-sm w-52 focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
            <button type="submit" className="bg-blue-600 text-white px-3 py-1.5 rounded-r text-sm hover:bg-blue-700">
              Search
            </button>
          </form>

          <div className="hidden md:flex items-center gap-3 text-sm">
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="flex items-center gap-1 text-gray-600 hover:text-gray-900">
                  <FiUser size={16} /> {user?.username}
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-1 text-gray-600 hover:text-gray-900">
                  <FiLogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-gray-900">Login</Link>
                <Link to="/register" className="bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700">
                  Register
                </Link>
              </>
            )}
          </div>

          <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t px-4 py-3 space-y-2 bg-white text-sm">
            <Link to="/" onClick={() => setMenuOpen(false)} className="block py-1">Home</Link>
            {isAuthenticated && (
              <Link to="/create" onClick={() => setMenuOpen(false)} className="block py-1">New Post</Link>
            )}
            <form onSubmit={(e) => { handleSearch(e); setMenuOpen(false); }} className="flex gap-2">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="flex-1 border rounded px-2 py-1"
              />
              <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded">Go</button>
            </form>
            {isAuthenticated ? (
              <>
                <Link to="/profile" onClick={() => setMenuOpen(false)} className="block py-1">Profile</Link>
                <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="block py-1 text-red-600">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="block py-1">Login</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="block py-1">Register</Link>
              </>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">{children}</main>

      <footer className="bg-white border-t py-6 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} BlogCMS. All rights reserved.
      </footer>
    </div>
  );
}
