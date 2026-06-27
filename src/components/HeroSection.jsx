import { motion } from 'framer-motion';
import { Leaf, TrendingDown, Globe2, Zap, ArrowRight } from 'lucide-react';

const stats = [
  { icon: Globe2,      label: 'Cities Monitored', value: '47',    color: 'emerald', glow: 'rgba(16,185,129,0.3)' },
  { icon: TrendingDown,label: 'Avg AQI Spike',    value: '+182%', color: 'rose',    glow: 'rgba(244,63,94,0.3)' },
  { icon: Zap,         label: 'Festivals Tracked', value: '120+',  color: 'amber',   glow: 'rgba(245,158,11,0.3)' },
  { icon: Leaf,        label: 'Eco Actions Logged',value: '8.2K',  color: 'sky',     glow: 'rgba(14,165,233,0.3)' },
];

const colorMap = {
  emerald: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/25' },
  rose:    { text: 'text-rose-400',    bg: 'bg-rose-500/10',    border: 'border-rose-500/25' },
  amber:   { text: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/25' },
  sky:     { text: 'text-sky-400',     bg: 'bg-sky-500/10',     border: 'border-sky-500/25' },
};

const floatingOrbs = [
  { size: 500, top: '5%',  left: '10%', color: 'rgba(16,185,129,0.07)',  delay: 0 },
  { size: 400, top: '55%', right: '5%', color: 'rgba(139,92,246,0.07)', delay: 1 },
  { size: 350, top: '30%', left: '55%', color: 'rgba(6,182,212,0.05)',  delay: 2 },
];

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-16">
      {/* Grid background */}
      <div className="absolute inset-0 bg-grid pointer-events-none" />

      {/* Gradient orbs */}
      {floatingOrbs.map((orb, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-3xl pointer-events-none"
          style={{
            width: orb.size,
            height: orb.size,
            background: orb.color,
            top: orb.top,
            left: orb.left,
            right: orb.right,
          }}
          animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 6 + orb.delay * 2, repeat: Infinity, delay: orb.delay, ease: 'easeInOut' }}
        />
      ))}

      {/* Decorative top arc */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
        {/* Live badge */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/25 rounded-full px-5 py-2 mb-8 shadow-lg shadow-emerald-500/10"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
          </span>
          <span className="text-sm text-emerald-400 font-semibold">Real-time Environmental Intelligence</span>
        </motion.div>

        {/* Main headline */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6"
        >
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-none">
            <span className="gradient-text">EcoPulse</span>
            <br />
            <span className="text-white">Festival</span>
            <br />
            <span
              className="text-transparent"
              style={{ WebkitTextStroke: '1.5px rgba(148,163,184,0.4)' }}
            >
              Intelligence
            </span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Track, visualize, predict and tell stories about environmental impacts across
          India's major festivals — from air quality to noise pollution to waste generation.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-20"
        >
          <a
            href="#timeline"
            className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold rounded-2xl transition-all duration-300 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-400/50 hover:-translate-y-1 overflow-hidden"
          >
            <span className="relative z-10">Explore Dashboard</span>
            <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </a>
          <a
            href="#predictor"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 text-white font-semibold rounded-2xl border border-slate-600/60 hover:border-slate-500 transition-all duration-300 hover:-translate-y-1"
            style={{ background: 'rgba(30,41,59,0.6)', backdropFilter: 'blur(12px)' }}
          >
            Predict Festival Impact
          </a>
        </motion.div>

        {/* Stats grid */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {stats.map(({ icon: Icon, label, value, color, glow }, i) => {
            const c = colorMap[color];
            return (
              <motion.div
                key={label}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className={`glass-card p-5 border ${c.border} group cursor-default`}
                style={{ boxShadow: `0 0 0 0 ${glow}` }}
                whileInView={{ boxShadow: `0 0 24px 0 ${glow}` }}
                viewport={{ once: true }}
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${c.bg} border ${c.border}`}>
                  <Icon className={`w-5 h-5 ${c.text}`} />
                </div>
                <div className={`text-3xl font-black mb-1 ${c.text}`}>{value}</div>
                <div className="text-xs text-slate-500 font-medium">{label}</div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-slate-600 font-medium tracking-widest uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="w-6 h-10 border-2 border-slate-700 rounded-full flex items-start justify-center p-1.5"
        >
          <div className="w-1.5 h-2.5 bg-emerald-400 rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
}
