import { useState } from 'react';
import { Leaf, Menu, X, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { label: 'Timeline',   href: '#timeline' },
  { label: 'Compare',   href: '#compare' },
  { label: 'Predict',   href: '#predictor' },
  { label: 'Twin',      href: '#twin' },
  { label: 'Heatmap',   href: '#heatmap' },
  { label: 'Leaderboard', href: '#leaderboard' },
  { label: 'Report',    href: '#report' },
  { label: 'Analytics', href: '#analytics' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/90 backdrop-blur-xl border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 bg-emerald-500/20 rounded-xl flex items-center justify-center glow-emerald">
              <Leaf className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <span className="font-bold text-lg gradient-text">EcoPulse</span>
              <p className="text-[10px] text-slate-400 -mt-1 leading-tight">Festival Impact Intelligence</p>
            </div>
          </div>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="px-3 py-1.5 text-sm text-slate-300 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-all duration-200"
              >
                {l.label}
              </a>
            ))}
          </div>

          {/* Live badge + hamburger */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-3 py-1">
              <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">Live Monitoring</span>
            </div>
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden border-t border-slate-700/50 bg-slate-900/95 overflow-hidden"
          >
            <div className="px-4 py-3 grid grid-cols-2 gap-2">
              {navLinks.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="px-3 py-2 text-sm text-slate-300 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-all"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
