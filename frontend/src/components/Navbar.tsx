import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { 
  MapPin, 
  Home, 
  List, 
  Map as MapIcon, 
  PlusCircle, 
  User as UserIcon,
  LogOut,
  ShieldAlert,
  Trophy,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navLinks = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Feed', path: '/feed', icon: List },
    { name: 'Map', path: '/map', icon: MapIcon },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full glass border-b border-white/10 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
  Civic<span className="text-m3-primary">AI</span>
</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative flex items-center gap-2 text-sm font-semibold transition-colors py-2 group ${
                    isActive ? 'text-white' : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 transition-colors ${isActive ? 'text-primary' : 'text-gray-400 group-hover:text-gray-200'}`} />
                  {link.name}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute -bottom-[18px] left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-blue-400 rounded-full"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="md:hidden inline-flex items-center justify-center rounded-full border border-border p-2 text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
              aria-label="Toggle navigation"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link
              to="/report"
              className="hidden md:flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-full font-medium transition-all transform hover:scale-105 shadow-lg shadow-primary/25"
            >
              <PlusCircle className="h-4 w-4" />
              Report Issue
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 focus:outline-none"
                >
                  <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center border-2 border-primary/20 hover:border-primary/50 transition-colors">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName} className="h-full w-full rounded-full object-cover" />
                    ) : (
                      <UserIcon className="h-5 w-5 text-foreground" />
                    )}
                  </div>
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-2 w-48 rounded-xl bg-card border shadow-xl py-2"
                    >
                      <div className="px-4 py-2 border-b border-border/50 mb-2">
                        <p className="text-sm font-medium text-foreground truncate">{user.displayName}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      </div>
                      
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                        >
                          <ShieldAlert className="h-4 w-4 text-primary" />
                          Admin Dashboard
                        </Link>
                      )}
                      
                      <div className="px-4 py-2 text-sm text-muted-foreground flex items-center justify-between">
                        <span>Points</span>
                        <span className="font-bold text-primary">{user.points}</span>
                      </div>
                      
                      <button
                        onClick={() => {
                          logout();
                          setDropdownOpen(false);
                        }}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors mt-2"
                      >
                        <LogOut className="h-4 w-4" />
                        Log out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="text-sm font-medium text-foreground hover:text-primary transition-colors px-4 py-2"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden bg-background border-t border-border/50 shadow-xl"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
                <div className="flex flex-col gap-2">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.path;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMobileNavOpen(false)}
                        className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                          isActive ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-muted/80'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {link.name}
                      </Link>
                    );
                  })}
                </div>

                <Link
                  to="/report"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90"
                >
                  <PlusCircle className="h-4 w-4" />
                  Report Issue
                </Link>

                {user ? (
                  <div className="rounded-2xl border border-border p-4 bg-card">
                    <p className="text-sm font-semibold text-foreground truncate">{user.displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
                      <span>Points</span>
                      <span className="font-semibold text-primary">{user.points}</span>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setMobileNavOpen(false);
                      }}
                      className="mt-4 w-full rounded-full border border-destructive px-4 py-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                    >
                      Log out
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileNavOpen(false)}
                    className="block rounded-full border border-border px-4 py-3 text-center text-sm font-medium text-foreground transition-colors hover:bg-muted/80"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
