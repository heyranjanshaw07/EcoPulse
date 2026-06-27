import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sliders, TrendingDown, Leaf, Bus, Recycle, Droplets } from 'lucide-react';

const interventions = [
  {
    id: 'crackers',
    icon: TrendingDown,
    label: 'Reduce Crackers by 40%',
    desc: 'Replace firecrackers with laser shows and eco-sparklers',
    delta: { aqi: -32, noise: -28, waste: -15, carbon: -20 },
    color: 'emerald',
  },
  {
    id: 'transport',
    icon: Bus,
    label: 'Increase Public Transport',
    desc: 'Free metro passes and 2x bus frequency during events',
    delta: { aqi: -12, noise: -5, waste: -3, carbon: -18 },
    color: 'sky',
  },
  {
    id: 'recycling',
    icon: Recycle,
    label: 'Recycling Stations (+50)',
    desc: 'Place colour-coded bins every 200m in celebration zones',
    delta: { aqi: -2, noise: 0, waste: -25, carbon: -8 },
    color: 'amber',
  },
  {
    id: 'idols',
    icon: Droplets,
    label: 'Eco-Friendly Idols',
    desc: 'Clay & natural pigment idols instead of PoP',
    delta: { aqi: -5, noise: 0, waste: -18, carbon: -10 },
    color: 'violet',
  },
];

const baseMetrics = { aqi: 247, noise: 96, waste: 480, carbon: 88 };

function AnimatedCounter({ value, suffix = '' }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {value}{suffix}
    </motion.span>
  );
}

const colorMap = {
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/40', text: 'text-emerald-400', check: 'bg-emerald-500' },
  sky:     { bg: 'bg-sky-500/10',     border: 'border-sky-500/40',     text: 'text-sky-400',     check: 'bg-sky-500'     },
  amber:   { bg: 'bg-amber-500/10',   border: 'border-amber-500/40',   text: 'text-amber-400',   check: 'bg-amber-500'   },
  violet:  { bg: 'bg-violet-500/10',  border: 'border-violet-500/40',  text: 'text-violet-400',  check: 'bg-violet-500'  },
};

export default function DigitalTwin() {
  const [active, setActive] = useState({});

  const toggle = (id) => setActive(a => ({ ...a, [id]: !a[id] }));

  const current = Object.entries(active)
    .filter(([, on]) => on)
    .reduce((acc, [id]) => {
      const int = interventions.find(i => i.id === id);
      return {
        aqi:    acc.aqi    + int.delta.aqi,
        noise:  acc.noise  + int.delta.noise,
        waste:  acc.waste  + int.delta.waste,
        carbon: acc.carbon + int.delta.carbon,
      };
    }, { aqi: 0, noise: 0, waste: 0, carbon: 0 });

  const result = {
    aqi:    Math.max(0, baseMetrics.aqi    + current.aqi),
    noise:  Math.max(0, baseMetrics.noise  + current.noise),
    waste:  Math.max(0, baseMetrics.waste  + current.waste),
    carbon: Math.max(0, baseMetrics.carbon + current.carbon),
  };

  const totalReduction = Math.round(
    ((baseMetrics.aqi - result.aqi) / baseMetrics.aqi * 40) +
    ((baseMetrics.noise - result.noise) / baseMetrics.noise * 30) +
    ((baseMetrics.waste - result.waste) / baseMetrics.waste * 30)
  );

  const anyActive = Object.values(active).some(Boolean);

  return (
    <section id="twin" className="py-20 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-xs font-semibold tracking-widest text-emerald-400 uppercase">Feature 04</span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2 mb-3">AI Digital Twin Simulation</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Toggle eco-interventions and watch real-time impact metrics update instantly.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Interventions */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Eco Interventions
            </h3>
            {interventions.map((int) => {
              const on = !!active[int.id];
              const c = colorMap[int.color];
              const Icon = int.icon;
              return (
                <motion.div
                  key={int.id}
                  onClick={() => toggle(int.id)}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className={`cursor-pointer rounded-xl p-4 border transition-all duration-300 ${on ? `${c.bg} ${c.border}` : 'bg-slate-800/50 border-slate-700/50'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${on ? `${c.bg} ${c.border} border` : 'bg-slate-700'}`}>
                      <Icon className={`w-5 h-5 ${on ? c.text : 'text-slate-400'}`} />
                    </div>
                    <div className="flex-1">
                      <div className={`font-semibold text-sm ${on ? 'text-white' : 'text-slate-300'}`}>{int.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{int.desc}</div>
                    </div>
                    {/* Toggle */}
                    <div className={`w-12 h-6 rounded-full relative transition-all duration-300 ${on ? c.check : 'bg-slate-600'}`}>
                      <motion.div
                        layout
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
                        animate={{ left: on ? '28px' : '4px' }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </div>
                  </div>
                  {on && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-3 grid grid-cols-4 gap-2 pt-3 border-t border-slate-700/50"
                    >
                      {Object.entries(int.delta).map(([k, v]) => (
                        <div key={k} className="text-center">
                          <div className={`text-sm font-bold ${v < 0 ? 'text-emerald-400' : 'text-slate-400'}`}>{v > 0 ? `+${v}` : v}%</div>
                          <div className="text-[10px] text-slate-500 capitalize">{k}</div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Live metrics */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Leaf className="w-4 h-4 text-emerald-400" />
              Simulated Impact
            </h3>

            {/* Reduction banner */}
            <AnimatePresence>
              {anyActive && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-emerald-500/15 border border-emerald-500/40 rounded-xl p-4 text-center"
                >
                  <div className="text-3xl font-black text-emerald-400">
                    <AnimatedCounter value={totalReduction} suffix="%" />
                  </div>
                  <div className="text-sm text-emerald-300 mt-1">Estimated Pollution Reduction</div>
                  <div className="text-xs text-slate-400 mt-1">Based on {Object.values(active).filter(Boolean).length} active intervention(s)</div>
                </motion.div>
              )}
            </AnimatePresence>

            {[
              { label: 'Air Quality Index', key: 'aqi',    base: baseMetrics.aqi,    unit: '',    color: result.aqi < 100 ? 'emerald' : result.aqi < 200 ? 'amber' : 'rose' },
              { label: 'Noise Level',       key: 'noise',  base: baseMetrics.noise,  unit: ' dB', color: result.noise < 65 ? 'emerald' : result.noise < 85 ? 'amber' : 'rose' },
              { label: 'Waste Generated',   key: 'waste',  base: baseMetrics.waste,  unit: ' T',  color: result.waste < 200 ? 'emerald' : result.waste < 350 ? 'amber' : 'rose' },
              { label: 'Carbon Score',      key: 'carbon', base: baseMetrics.carbon, unit: ' pts',color: result.carbon < 40 ? 'emerald' : result.carbon < 70 ? 'amber' : 'rose' },
            ].map(({ label, key, base, unit, color }) => {
              const pct = Math.round(((base - result[key]) / base) * 100);
              const textColor = color === 'rose' ? 'text-rose-400' : color === 'amber' ? 'text-amber-400' : 'text-emerald-400';
              return (
                <div key={key} className="glass-card p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-slate-400">{label}</span>
                    {pct > 0 && <span className="text-xs text-emerald-400 font-semibold">-{pct}% ↓</span>}
                  </div>
                  <div className="flex items-end gap-3">
                    <div className={`text-3xl font-black ${textColor}`}>
                      <AnimatedCounter value={result[key]} suffix={unit} />
                    </div>
                    {anyActive && (
                      <div className="text-xs text-slate-500 mb-1">was {base}{unit}</div>
                    )}
                  </div>
                  <div className="mt-2 h-2 bg-slate-700 rounded-full overflow-hidden">
                    <motion.div
                      animate={{ width: `${Math.min(100, (result[key] / (base * 1.1)) * 100)}%` }}
                      transition={{ duration: 0.5 }}
                      className="h-full rounded-full"
                      style={{ background: color === 'rose' ? '#f43f5e' : color === 'amber' ? '#f59e0b' : '#10b981' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
