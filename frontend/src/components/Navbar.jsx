import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaPlus, FaUser, FaSignOutAlt, FaBars, FaTimes, FaSearch } from 'react-icons/fa';
import { MdLightMode, MdDarkMode } from 'react-icons/md';
import { TiMessages } from 'react-icons/ti';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationDropdown from './NotificationDropdown';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/explore?q=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
            setIsMenuOpen(false);
        }
    };

    // Helper function to get full image URL
    const getImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/40';
        if (url.startsWith('http')) return url;
        return `http://localhost:5000${url}`;
    };

    return (
        <nav className="bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-md border-b border-border/50 sticky top-0 z-50 transition-all duration-300">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center gap-8">
                        <Link to="/" className="text-2xl font-bold text-primary">
                            Projfolio
                        </Link>

                        {/* Desktop Search */}
                        <form onSubmit={handleSearch} className="hidden md:flex relative w-64 lg:w-80">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm" />
                            <input
                                type="text"
                                placeholder="Search projects and Peoples...."
                                className="w-full pl-9 pr-4 py-2 bg-bg-secondary border border-border rounded-full text-sm text-text-primary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-text-muted"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </form>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-6">
                        <Link to="/explore" className="text-text-secondary hover:text-text-primary transition-colors hover:drop-shadow-md">
                            Explore
                        </Link>

                        <Link to="/about" className="text-text-secondary hover:text-text-primary transition-colors hover:drop-shadow-md">
                            About
                        </Link>

                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-yellow-400 dark:hover:bg-gray-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300 shadow-sm hover:shadow-md"
                            aria-label="Toggle Theme"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.div
                                    key={theme}
                                    initial={{ scale: 0, opacity: 0, rotate: -180 }}
                                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                                    exit={{ scale: 0, opacity: 0, rotate: 180 }}
                                    transition={{ duration: 0.5, ease: "easeInOut" }}
                                    className="flex items-center justify-center p-1"
                                >
                                    {theme === 'dark' ? <MdLightMode size={20} /> : <MdDarkMode size={20} />}
                                </motion.div>
                            </AnimatePresence>
                        </button>

                        {user ? (
                            <>
                                <Link to="/messages" className="text-text-secondary hover:text-text-primary transition-colors relative hover:drop-shadow-md">
                                    <TiMessages size={24} />
                                </Link>
                                <NotificationDropdown />
                                <Link
                                    to="/create-project"
                                    className="flex items-center space-x-2 bg-primary text-white px-6 py-2 rounded-full hover:bg-primary-dark transition-all duration-300 shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5"
                                >
                                    <FaPlus size={14} />
                                    <span className="font-medium tracking-wide text-sm">New Project</span>
                                </Link>

                                <div className="relative group">
                                    <button className="flex items-center space-x-2 text-text-secondary hover:text-text-primary focus:outline-none hover:drop-shadow-md">
                                        <img
                                            src={getImageUrl(user.profilePicture)}
                                            alt="Profile"
                                            className="w-8 h-8 rounded-full object-cover border border-border"
                                        />
                                        <span>{user.firstName} {user.lastName}</span>
                                    </button>

                                    <div className="absolute right-0 mt-2 w-48 bg-bg-card border border-border rounded-md shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                        {user.role === 'admin' && (
                                            <Link
                                                to="/admin"
                                                className="block px-4 py-2 text-sm text-primary font-semibold hover:bg-bg-secondary"
                                            >
                                                Admin Dashboard
                                            </Link>
                                        )}
                                        <Link
                                            to="/dashboard"
                                            className="block px-4 py-2 text-sm text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                                        >
                                            Dashboard
                                        </Link>
                                        <Link
                                            to={`/profile/${user._id}`}
                                            className="block px-4 py-2 text-sm text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                                        >
                                            Profile
                                        </Link>
                                        <Link
                                            to="/settings"
                                            className="block px-4 py-2 text-sm text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                                        >
                                            Settings
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-bg-secondary"
                                        >
                                            Sign Out
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link
                                    to="/login"
                                    className="text-text-secondary hover:text-text-primary transition-colors"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/signup"
                                    className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors"
                                >
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden text-text-secondary hover:text-text-primary"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
                    </button>
                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                    {isMenuOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            className="md:hidden border-t border-border overflow-hidden"
                        >
                            <div className="py-4 flex flex-col space-y-4">
                                {/* Mobile Search */}
                                <form onSubmit={handleSearch} className="px-2">
                                    <div className="relative">
                                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm" />
                                        <input
                                            type="text"
                                            placeholder="Search..."
                                            className="w-full pl-9 pr-4 py-2 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-text-muted"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                </form>

                                <Link
                                    to="/explore"
                                    className="text-text-secondary hover:text-text-primary px-2"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    Explore
                                </Link>
                                <Link
                                    to="/about"
                                    className="text-text-secondary hover:text-text-primary px-2"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    About
                                </Link>

                                <button
                                    onClick={toggleTheme}
                                    className="flex items-center space-x-2 text-text-secondary hover:text-text-primary px-2 py-2 w-full text-left"
                                >
                                    <div className="w-6 h-6 flex items-center justify-center">
                                        <AnimatePresence mode="wait" initial={false}>
                                            <motion.div
                                                key={theme}
                                                initial={{ scale: 0, opacity: 0, rotate: -180 }}
                                                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                                                exit={{ scale: 0, opacity: 0, rotate: 180 }}
                                                transition={{ duration: 0.5, ease: "easeInOut" }}
                                            >
                                                {theme === 'dark' ? <MdLightMode size={22} /> : <MdDarkMode size={22} />}
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>
                                    <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                                </button>

                                {user ? (
                                    <>
                                        <Link
                                            to="/create-project"
                                            className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg mx-2 mb-2 hover:bg-primary-dark transition-colors shadow-md"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            <FaPlus size={14} />
                                            <span className="font-medium">New Project</span>
                                        </Link>
                                        <Link
                                            to="/messages"
                                            className="flex items-center space-x-2 text-text-secondary hover:text-text-primary px-2"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            <TiMessages size={18} />
                                            <span>Messages</span>
                                        </Link>
                                        {user.role === 'admin' && (
                                            <Link
                                                to="/admin"
                                                className="text-primary font-semibold px-2"
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                Admin Dashboard
                                            </Link>
                                        )}
                                        <Link
                                            to="/dashboard"
                                            className="text-text-secondary hover:text-text-primary px-2"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Dashboard
                                        </Link>
                                        <Link
                                            to={`/profile/${user._id}`}
                                            className="text-text-secondary hover:text-text-primary px-2"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Profile
                                        </Link>
                                        <Link
                                            to="/settings"
                                            className="text-text-secondary hover:text-text-primary px-2"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Settings
                                        </Link>
                                        <button
                                            onClick={() => {
                                                handleLogout();
                                                setIsMenuOpen(false);
                                            }}
                                            className="text-left text-red-500 px-2"
                                        >
                                            Sign Out
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            to="/login"
                                            className="text-text-secondary hover:text-text-primary px-2"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            to="/signup"
                                            className="text-primary font-semibold px-2"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Sign Up
                                        </Link>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </nav >
    );
};

export default Navbar;
