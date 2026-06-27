import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X } from 'lucide-react';
import { leaderboard } from '../data/mockData';

const badgeColors = {
  'Green Hero': { bg: 'bg-emerald-500/10', border: 'border-emerald-500/40', text: 'text-emerald-400' },
  'Moderate':   { bg: 'bg-amber-500/10',   border: 'border-amber-500/40',   text: 'text-amber-400'   },
  'Critical':   { bg: 'bg-rose-500/10',    border: 'border-rose-500/40',    text: 'text-rose-400'    },
};

const pledgeText = "I pledge to celebrate festivals responsibly. I commit to reducing firecrackers, using eco-friendly materials, segregating waste, and spreading environmental awareness in my community. 🌿 #EcoPulse";

function PledgeModal({ onClose }) {
  const [pledged, setPledged] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-slate-800 border border-slate-700 rounded-2xl p-8 max-w-md w-full shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
              <span className="text-xl">🌿</span>
            </div>
            <h3 className="text-xl font-bold text-white">Take the Green Pledge</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-slate-300 text-sm leading-relaxed mb-6 italic">"{pledgeText}"</p>

        {pledged ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-4"
          >
            <div className="text-4xl mb-3">🎉</div>
            <div className="text-emerald-400 font-bold text-lg">Pledge Taken!</div>
            <div className="text-slate-400 text-sm mt-1">You earned the "Earth Protector" badge. +200 pts</div>
          </motion.div>
        ) : (
          <button
            onClick={() => setPledged(true)}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/25"
          >
            🤝 I Take This Pledge
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function Leaderboard() {
  const [showPledge, setShowPledge] = useState(false);

  return (
    <section id="leaderboard" className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-xs font-semibold tracking-widest text-emerald-400 uppercase">Feature 07</span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2 mb-3">Green Celebration Leaderboard</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Cities ranked by environmental recovery performance during and after their major festivals.
          </p>
        </motion.div>

        {/* Top 3 Podium */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {leaderboard.slice(0, 3).map((city, i) => {
            const c = badgeColors[city.badge];
            return (
              <motion.div
                key={city.city}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`glass-card p-5 text-center border hover-lift ${c.border}`}
              >
                <div className="text-4xl mb-2">{city.medal}</div>
                <div className="font-bold text-white text-lg">{city.city}</div>
                <div className={`text-xs font-semibold mt-1 px-2 py-0.5 rounded-full inline-block ${c.bg} ${c.text} border ${c.border}`}>
                  {city.badge}
                </div>
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Recovery</span>
                    <span className={`font-bold ${c.text}`}>{city.recoveryRate}%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">AQI Recovery</span>
                    <span className="text-slate-300">{city.aqiRecovery}%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Waste Recovery</span>
                    <span className="text-slate-300">{city.wasteRecovery}%</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Full table */}
        <div className="glass-card overflow-hidden mb-8">
          <div className="p-5 border-b border-slate-700/50 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-semibold text-slate-300">Full Rankings</span>
          </div>
          <div className="divide-y divide-slate-700/30">
            {leaderboard.map((city, i) => {
              const c = badgeColors[city.badge];
              return (
                <motion.div
                  key={city.city}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-slate-700/20 transition"
                >
                  <div className="w-8 text-center text-xl">{city.medal}</div>
                  <div className="flex-1 font-semibold text-white">{city.city}</div>
                  <div className={`text-xs px-2 py-1 rounded-full ${c.bg} ${c.text} border ${c.border}`}>{city.badge}</div>
                  <div className="hidden sm:flex gap-6 text-sm">
                    <div className="text-center">
                      <div className={`font-bold ${c.text}`}>{city.recoveryRate}%</div>
                      <div className="text-xs text-slate-500">Recovery</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-slate-300">{city.aqiRecovery}%</div>
                      <div className="text-xs text-slate-500">AQI</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-slate-300">{city.wasteRecovery}%</div>
                      <div className="text-xs text-slate-500">Waste</div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Pledge button */}
        <div className="text-center">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowPledge(true)}
            className="px-10 py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-900 font-black text-lg rounded-2xl shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all duration-300"
          >
            🤝 Take a Green Pledge
          </motion.button>
          <p className="text-xs text-slate-500 mt-3">Join 12,847 citizens who have already pledged</p>
        </div>
      </div>

      <AnimatePresence>
        {showPledge && <PledgeModal onClose={() => setShowPledge(false)} />}
      </AnimatePresence>
    </section>
  );
}
