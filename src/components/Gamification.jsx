import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Award, Shield, Lock, Plus, Check } from 'lucide-react';
import { badges } from '../data/mockData';

const actions = [
  { id: 1, label: 'Report pollution incident',  pts: 50,  icon: '📍' },
  { id: 2, label: 'Share eco story',             pts: 25,  icon: '📤' },
  { id: 3, label: 'Complete green pledge',        pts: 200, icon: '🤝' },
  { id: 4, label: 'Attend eco workshop',          pts: 150, icon: '🎓' },
  { id: 5, label: 'Plant a tree (verified)',       pts: 300, icon: '🌱' },
];

const colorCls = {
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/40', text: 'text-emerald-400', glow: '0 0 30px rgba(16,185,129,0.3)' },
  amber:   { bg: 'bg-amber-500/10',  border: 'border-amber-500/40',  text: 'text-amber-400',  glow: '0 0 30px rgba(245,158,11,0.3)' },
  sky:     { bg: 'bg-sky-500/10',    border: 'border-sky-500/40',    text: 'text-sky-400',    glow: '0 0 30px rgba(14,165,233,0.3)' },
};

const BADGE_THRESHOLDS = { protector: 200, warrior: 300, hero: 500 };

export default function Gamification() {
  const [points,   setPoints]   = useState(0);
  const [unlocked, setUnlocked] = useState({});
  const [claimed,  setClaimed]  = useState({});   // tracks which actions were already claimed
  const [toast,    setToast]    = useState(null);
  const [toastQueue, setToastQueue] = useState([]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const earn = (action) => {
    // Prevent double-claim
    if (claimed[action.id]) return;

    const newPts = points + action.pts;
    setPoints(newPts);
    setClaimed(prev => ({ ...prev, [action.id]: true }));

    // Check badge unlocks in order
    const newUnlocked = { ...unlocked };
    const toasts = [];

    if (newPts >= BADGE_THRESHOLDS.protector && !newUnlocked.protector) {
      newUnlocked.protector = true;
      toasts.push('🛡️ Earth Protector badge unlocked!');
    }
    if (newPts >= BADGE_THRESHOLDS.warrior && !newUnlocked.warrior) {
      newUnlocked.warrior = true;
      toasts.push('⚡ Eco Warrior badge unlocked!');
    }
    if (newPts >= BADGE_THRESHOLDS.hero && !newUnlocked.hero) {
      newUnlocked.hero = true;
      toasts.push('🌍 Green Hero badge unlocked!');
    }

    setUnlocked(newUnlocked);

    // Show first badge toast or points toast
    if (toasts.length > 0) {
      showToast(toasts[0]);
    } else {
      showToast(`+${action.pts} pts earned — ${action.label}! 🌿`);
    }
  };

  const thresholds = [
    { id: 'protector', pts: BADGE_THRESHOLDS.protector },
    { id: 'warrior',   pts: BADGE_THRESHOLDS.warrior   },
    { id: 'hero',      pts: BADGE_THRESHOLDS.hero       },
  ];

  const levelLabel =
    points >= 500 ? 'Green Hero 🌍' :
    points >= 300 ? 'Eco Warrior ⚡' :
    points >= 200 ? 'Earth Protector 🛡️' :
    'Newcomer 🌱';

  return (
    <section id="gamification" className="py-20 px-4 bg-slate-950/40">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-xs font-semibold tracking-widest text-emerald-400 uppercase">Feature 10</span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2 mb-3">Gamification &amp; Rewards</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Earn points for eco actions and unlock badges as you climb the green hero ladder.
          </p>
        </motion.div>

        {/* ── Points display ──────────────────────────────────── */}
        <div className="flex justify-center mb-10">
          <motion.div
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="glass-card px-12 py-8 text-center glow-emerald"
          >
            <div className="flex items-center gap-3 justify-center">
              <Star className="w-7 h-7 text-amber-400 fill-amber-400" />
              <motion.div
                key={points}
                initial={{ scale: 1.4, color: '#10b981' }}
                animate={{ scale: 1, color: '#fbbf24' }}
                transition={{ duration: 0.5 }}
                className="text-5xl font-black text-amber-400"
              >
                {points.toLocaleString()}
              </motion.div>
              <Star className="w-7 h-7 text-amber-400 fill-amber-400" />
            </div>
            <div className="text-slate-400 text-sm mt-2 font-medium">Eco Points Earned</div>

            {/* Current level */}
            <div className="mt-2 text-xs font-bold text-emerald-400">{levelLabel}</div>

            {/* Progress bars */}
            <div className="mt-4 space-y-2 max-w-xs mx-auto">
              {thresholds.map(({ id, pts }) => {
                const bd  = badges.find(b => b.id === id);
                const pct = Math.min(100, Math.round((points / pts) * 100));
                return (
                  <div key={id} className="flex items-center gap-3 text-xs">
                    <span className="w-16 text-right text-slate-400">{bd?.name?.split(' ')[0]}</span>
                    <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6 }}
                        className={`h-full rounded-full ${unlocked[id] ? 'bg-amber-400' : 'bg-emerald-500'}`}
                      />
                    </div>
                    <span className="text-slate-500">{pts} pts</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ── Badges ─────────────────────────────────────────── */}
          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              Achievement Badges
            </h3>
            <div className="space-y-4">
              {badges.map((badge) => {
                const bd         = thresholds.find(t => t.id === badge.id);
                const isUnlocked = !!unlocked[badge.id];
                const c          = colorCls[badge.color] || colorCls.emerald;
                return (
                  <motion.div
                    key={badge.id}
                    layout
                    whileHover={isUnlocked ? { scale: 1.02 } : {}}
                    animate={isUnlocked ? { opacity: 1 } : { opacity: 0.6 }}
                    className={`rounded-xl border p-5 flex items-center gap-5 transition-all ${
                      isUnlocked ? `${c.bg} ${c.border}` : 'bg-slate-800/30 border-slate-700/30'
                    }`}
                    style={isUnlocked ? { boxShadow: c.glow } : {}}
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl transition-all ${
                      isUnlocked ? `${c.bg} border ${c.border}` : 'bg-slate-700'
                    }`}>
                      {isUnlocked ? badge.icon : <Lock className="w-6 h-6 text-slate-500" />}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-white flex items-center gap-2">
                        {badge.name}
                        {isUnlocked && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          >
                            ✓ Unlocked!
                          </motion.span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{badge.desc}</div>
                      <div className={`text-xs font-semibold mt-1.5 ${isUnlocked ? c.text : 'text-slate-500'}`}>
                        {isUnlocked ? `+${badge.points} pts earned` : `Requires ${bd?.pts} pts`}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* ── Actions ────────────────────────────────────────── */}
          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              Earn Points — Eco Actions
            </h3>
            <div className="space-y-3">
              {actions.map((action) => {
                const isClaimed = !!claimed[action.id];
                return (
                  <motion.div
                    key={action.id}
                    whileHover={!isClaimed ? { x: 4 } : {}}
                    className={`glass-card px-5 py-4 flex items-center gap-4 border transition-all ${
                      isClaimed ? 'border-emerald-500/20 opacity-70' : 'border-transparent hover:border-emerald-500/30'
                    }`}
                  >
                    <span className="text-2xl">{action.icon}</span>
                    <span className="flex-1 text-sm text-slate-300">{action.label}</span>
                    <span className={`text-sm font-bold ${isClaimed ? 'text-slate-500' : 'text-amber-400'}`}>
                      +{action.pts}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.93 }}
                      onClick={() => earn(action)}
                      disabled={isClaimed}
                      className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg transition font-semibold ${
                        isClaimed
                          ? 'bg-slate-700/50 border border-slate-600 text-slate-400 cursor-not-allowed'
                          : 'bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 cursor-pointer'
                      }`}
                    >
                      {isClaimed ? <><Check className="w-3 h-3" /> Claimed</> : <><Plus className="w-3 h-3" /> Claim</>}
                    </motion.button>
                  </motion.div>
                );
              })}
            </div>

            {/* Reset for demo purposes */}
            <button
              onClick={() => { setPoints(0); setClaimed({}); setUnlocked({}); showToast('Points reset — ready to earn again! 🔄'); }}
              className="mt-4 text-xs text-slate-500 hover:text-slate-400 underline transition w-full text-center"
            >
              Reset (demo)
            </button>
          </div>
        </div>
      </div>

      {/* ── Toast notification ─────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0,  x: '-50%' }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 bg-emerald-500 text-slate-900 px-6 py-3 rounded-xl font-bold text-sm shadow-xl z-50 whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
