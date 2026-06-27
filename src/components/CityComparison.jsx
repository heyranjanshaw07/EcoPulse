import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts';
import { cityData, festivalsList } from '../data/mockData';
import {
  ChevronDown, ArrowLeftRight, TrendingUp, Wind, Volume2,
  Trash2, Leaf, RefreshCw, Search, X, Filter,
} from 'lucide-react';

// ── Constants ────────────────────────────────────────────────────────────────
const metrics = [
  { key: 'aqi',      label: 'Air Quality Index', unit: '',    icon: Wind,      low: 150, high: 250 },
  { key: 'noise',    label: 'Noise Level',        unit: 'dB', icon: Volume2,   low: 70,  high: 90  },
  { key: 'waste',    label: 'Waste Generated',    unit: 'T',  icon: Trash2,    low: 250, high: 450 },
  { key: 'carbon',   label: 'Carbon Footprint',   unit: 'pts',icon: Leaf,      low: 50,  high: 80  },
  { key: 'recovery', label: 'Recovery Rate',      unit: '%',  icon: RefreshCw, low: 60,  high: 80  },
];

const REGION_ORDER = ['North', 'South', 'East', 'West', 'Central', 'Northeast', 'Island'];
const REGION_EMOJI = { North:'🌄', South:'🌊', East:'🌅', West:'🌇', Central:'🏔️', Northeast:'🌿', Island:'🏝️' };

// ── Helper Functions ─────────────────────────────────────────────────────────
function scoreColor(val, low, high, isRecovery = false) {
  if (isRecovery) {
    return val >= high ? '#10b981' : val >= low ? '#f59e0b' : '#f43f5e';
  }
  return val <= low ? '#10b981' : val <= high ? '#f59e0b' : '#f43f5e';
}

function getGrade(recovery) {
  if (recovery >= 85) return { label: 'Excellent', color: '#10b981' };
  if (recovery >= 70) return { label: 'Good',      color: '#34d399' };
  if (recovery >= 55) return { label: 'Moderate',  color: '#f59e0b' };
  if (recovery >= 40) return { label: 'Poor',      color: '#fb923c' };
  return                     { label: 'Critical',  color: '#f43f5e' };
}

// Group cities by region, then sort each group by state name
function buildGroupedCities(filter) {
  const groups = {};
  Object.entries(cityData).forEach(([name, cd]) => {
    if (filter && !cd.festivals.includes(filter)) return;
    const r = cd.region;
    if (!groups[r]) groups[r] = [];
    groups[r].push(name);
  });
  // Sort within each region by state then city
  Object.keys(groups).forEach(r => {
    groups[r].sort((a, b) => {
      const sa = cityData[a].state, sb = cityData[b].state;
      return sa !== sb ? sa.localeCompare(sb) : a.localeCompare(b);
    });
  });
  return groups;
}

// ── Festival Filter Dropdown ──────────────────────────────────────────────────
function FestivalFilter({ value, onChange }) {
  const [open, setOpen]     = useState(false);
  const [query, setQuery]   = useState('');
  const ref = useRef(null);

  useEffect(() => {
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = festivalsList.filter(f =>
    f.name.toLowerCase().includes(query.toLowerCase()) ||
    f.region.toLowerCase().includes(query.toLowerCase())
  );

  // Group festivals by region
  const grouped = {};
  filtered.forEach(f => {
    if (!grouped[f.region]) grouped[f.region] = [];
    grouped[f.region].push(f);
  });

  const selected = value ? festivalsList.find(f => f.name === value) : null;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all duration-200 hover:border-emerald-500/40"
        style={{
          background: value ? 'rgba(16,185,129,0.08)' : 'rgba(15,28,46,0.8)',
          borderColor: value ? 'rgba(16,185,129,0.35)' : 'rgba(100,116,139,0.2)',
        }}
      >
        <Filter className="w-4 h-4 text-emerald-400 flex-shrink-0" />
        <span className="flex-1 text-left text-sm font-medium">
          {selected ? (
            <span className="flex items-center gap-2">
              <span>{selected.emoji}</span>
              <span className="text-white">{selected.name}</span>
              <span className="text-xs text-slate-500">· {selected.region}</span>
            </span>
          ) : (
            <span className="text-slate-500">Filter by Festival (optional)</span>
          )}
        </span>
        {value ? (
          <button
            onClick={e => { e.stopPropagation(); onChange(null); setOpen(false); }}
            className="p-1 rounded-lg hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <ChevronDown
            className="w-4 h-4 text-slate-500 flex-shrink-0 transition-transform duration-200"
            style={{ transform: open ? 'rotate(180deg)' : 'none' }}
          />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute top-full mt-2 left-0 right-0 z-[60] rounded-2xl shadow-2xl overflow-hidden"
            style={{ background: '#0a1628', border: '1px solid rgba(100,116,139,0.25)' }}
          >
            {/* Search */}
            <div className="p-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: 'rgba(30,41,59,0.8)' }}>
                <Search className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search festivals…"
                  className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 outline-none"
                />
                {query && <button onClick={() => setQuery('')}><X className="w-3 h-3 text-slate-500 hover:text-slate-300" /></button>}
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto custom-scrollbar p-2">
              {/* Clear option */}
              {value && (
                <button
                  onClick={() => { onChange(null); setOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all mb-1"
                >
                  <X className="w-3.5 h-3.5" /> Clear filter
                </button>
              )}
              {Object.entries(grouped).map(([region, festivals]) => (
                <div key={region}>
                  <div className="px-3 py-1.5 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                    {region}
                  </div>
                  {festivals.map(f => (
                    <button
                      key={f.name}
                      onClick={() => { onChange(f.name); setOpen(false); setQuery(''); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-sm transition-all duration-150"
                      style={{
                        background: value === f.name ? 'rgba(16,185,129,0.15)' : 'transparent',
                        color: value === f.name ? '#10b981' : '#94a3b8',
                        border: value === f.name ? '1px solid rgba(16,185,129,0.3)' : '1px solid transparent',
                      }}
                    >
                      <span className="text-base w-5 text-center">{f.emoji}</span>
                      <span className="font-medium">{f.name}</span>
                    </button>
                  ))}
                </div>
              ))}
              {Object.keys(grouped).length === 0 && (
                <div className="text-center py-6 text-slate-600 text-sm">No festivals found</div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── City Selector ─────────────────────────────────────────────────────────────
function CitySelector({ value, onChange, exclude, groupedCities }) {
  const [open, setOpen]   = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);
  const cd  = cityData[value];

  useEffect(() => {
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Filter by search query within grouped cities
  const filteredGroups = {};
  REGION_ORDER.forEach(region => {
    if (!groupedCities[region]) return;
    const cities = groupedCities[region].filter(c =>
      c !== exclude &&
      (c.toLowerCase().includes(query.toLowerCase()) ||
       cityData[c].state.toLowerCase().includes(query.toLowerCase()))
    );
    if (cities.length) filteredGroups[region] = cities;
  });

  return (
    <div ref={ref} className="relative">
      {/* Trigger button */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 p-4 rounded-2xl border transition-all duration-300 hover:scale-[1.01]"
        style={{ background: `${cd.color}10`, borderColor: `${cd.color}35` }}
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-lg font-black text-white flex-shrink-0"
          style={{ background: `${cd.color}28`, border: `2px solid ${cd.color}` }}
        >
          {value[0]}
        </div>
        <div className="flex-1 text-left min-w-0">
          <div className="font-bold text-white text-base truncate">{value}</div>
          <div className="text-xs text-slate-500 truncate">{cd.state}</div>
        </div>
        <div className="text-right mr-1 flex-shrink-0">
          <div className="text-xl font-black" style={{ color: cd.color }}>{cd.aqi}</div>
          <div className="text-[10px] text-slate-600">AQI</div>
        </div>
        <ChevronDown
          className="w-4 h-4 text-slate-500 flex-shrink-0 transition-transform duration-200"
          style={{ transform: open ? 'rotate(180deg)' : 'none' }}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute top-full mt-2 left-0 right-0 z-50 rounded-2xl shadow-2xl overflow-hidden"
            style={{ background: '#0a1628', border: '1px solid rgba(100,116,139,0.25)', minWidth: 260 }}
          >
            {/* Search */}
            <div className="p-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: 'rgba(30,41,59,0.8)' }}>
                <Search className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search city or state…"
                  className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 outline-none"
                />
                {query && <button onClick={() => setQuery('')}><X className="w-3 h-3 text-slate-500 hover:text-slate-300" /></button>}
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto custom-scrollbar p-2">
              {Object.entries(filteredGroups).map(([region, cities]) => (
                <div key={region}>
                  {/* Region header */}
                  <div className="flex items-center gap-1.5 px-3 py-1.5">
                    <span className="text-sm">{REGION_EMOJI[region]}</span>
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{region} India</span>
                    <div className="flex-1 h-px bg-slate-800 ml-1" />
                    <span className="text-[10px] text-slate-700">{cities.length}</span>
                  </div>

                  {/* Cities grouped by state */}
                  {(() => {
                    // Sub-group by state
                    const byState = {};
                    cities.forEach(c => {
                      const s = cityData[c].state;
                      if (!byState[s]) byState[s] = [];
                      byState[s].push(c);
                    });
                    return Object.entries(byState).map(([state, stateCities]) => (
                      <div key={state}>
                        <div className="px-3 py-1 text-[10px] text-slate-700 font-semibold">{state}</div>
                        {stateCities.map(city => {
                          const c = cityData[city];
                          const isActive = city === value;
                          return (
                            <button
                              key={city}
                              onClick={() => { onChange(city); setOpen(false); setQuery(''); }}
                              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all duration-100"
                              style={{
                                background: isActive ? `${c.color}18` : 'transparent',
                                border: isActive ? `1px solid ${c.color}40` : '1px solid transparent',
                              }}
                            >
                              <div
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                                style={{ background: `${c.color}28`, border: `1.5px solid ${c.color}` }}
                              >
                                {city[0]}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-semibold text-white truncate">{city}</div>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <div className="text-xs font-bold" style={{ color: c.color }}>{c.aqi}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ));
                  })()}
                </div>
              ))}
              {Object.keys(filteredGroups).length === 0 && (
                <div className="text-center py-8 text-slate-600 text-sm">No cities found</div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Custom Chart Tooltip ──────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-4 py-3 shadow-xl" style={{ background: '#1a2840', border: '1px solid rgba(100,116,139,0.3)' }}>
      <p className="text-xs text-slate-400 mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 text-sm font-semibold">
          <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: p.color }} />
          <span className="text-slate-300">{p.name}:</span>
          <span style={{ color: p.color }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
export default function CityComparison() {
  const [festivalFilter, setFestivalFilter] = useState(null); // no default
  const [cityA, setCityA]   = useState('Delhi');
  const [cityB, setCityB]   = useState('Kolkata');
  const [activeTab, setActiveTab] = useState('bars');

  // Rebuild grouped cities whenever festival filter changes
  const groupedCities = buildGroupedCities(festivalFilter);
  const allFiltered   = Object.values(groupedCities).flat();

  // If selected cities are no longer in filtered list, reset them
  const effectiveCityA = allFiltered.includes(cityA) ? cityA : (allFiltered[0] ?? 'Delhi');
  const effectiveCityB = allFiltered.includes(cityB) ? cityB : (allFiltered[1] ?? 'Mumbai');

  const cdA = cityData[effectiveCityA];
  const cdB = cityData[effectiveCityB];

  function swapCities() {
    setCityA(effectiveCityB);
    setCityB(effectiveCityA);
  }

  const totalCities = allFiltered.length;

  const trendData = cdA.trend.map((v, i) => ({
    day: `D${i - 3}`,
    [effectiveCityA]: v,
    [effectiveCityB]: cdB.trend[i],
  }));

  const radarData = metrics.map(m => ({
    metric: m.label.split(' ')[0],
    [effectiveCityA]: m.key === 'recovery'
      ? cdA[m.key]
      : Math.round(Math.max(0, (1 - cdA[m.key] / (m.high * 1.5)) * 100)),
    [effectiveCityB]: m.key === 'recovery'
      ? cdB[m.key]
      : Math.round(Math.max(0, (1 - cdB[m.key] / (m.high * 1.5)) * 100)),
  }));

  const winner      = cdA.recovery > cdB.recovery ? effectiveCityA : effectiveCityB;
  const winnerColor = cdA.recovery > cdB.recovery ? cdA.color : cdB.color;

  return (
    <section id="compare" className="py-24 px-4 relative overflow-hidden">
      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-0 left-1/4 w-80 h-80 rounded-full blur-3xl opacity-8"
          style={{ background: cdA.color }}
        />
        <motion.div
          animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 10, repeat: Infinity, delay: 1 }}
          className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-8"
          style={{ background: cdB.color }}
        />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 mb-4">
            <TrendingUp className="w-3 h-3" /> Feature 02
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-white mt-2 mb-3">
            City <span className="gradient-text">Comparison</span>
          </h2>
          <p className="text-slate-400 max-w-lg mx-auto text-base">
            Compare environmental impact across <span className="text-white font-semibold">70+ Indian cities</span> from all states &amp; UTs.
            Filter by festival to see which cities are affected.
          </p>
        </motion.div>

        {/* ── Festival Filter Row ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-5"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Festival Filter</span>
            <div className="flex-1 h-px bg-slate-800" />
            <AnimatePresence>
              {festivalFilter && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="text-xs text-emerald-400 font-semibold"
                >
                  {totalCities} cities celebrate this
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <FestivalFilter value={festivalFilter} onChange={setFestivalFilter} />
        </motion.div>

        {/* ── City Selectors ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 mb-6"
        >
          <CitySelector
            value={effectiveCityA}
            onChange={setCityA}
            exclude={effectiveCityB}
            groupedCities={groupedCities}
          />

          <motion.button
            whileHover={{ scale: 1.15, rotate: 180 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.3 }}
            onClick={swapCities}
            className="w-12 h-12 rounded-full flex items-center justify-center text-slate-300 hover:text-white transition-colors flex-shrink-0"
            style={{ background: 'rgba(30,41,59,0.9)', border: '1px solid rgba(100,116,139,0.3)' }}
            title="Swap cities"
          >
            <ArrowLeftRight className="w-5 h-5" />
          </motion.button>

          <CitySelector
            value={effectiveCityB}
            onChange={setCityB}
            exclude={effectiveCityA}
            groupedCities={groupedCities}
          />
        </motion.div>

        {/* ── Festival tags for each city ── */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {[[effectiveCityA, cdA], [effectiveCityB, cdB]].map(([city, cd]) => (
            <div key={city} className="flex flex-wrap gap-1.5 items-center">
              <span className="text-xs text-slate-600 font-medium mr-1">Festivals:</span>
              {cd.festivals.slice(0, 4).map(f => (
                <button
                  key={f}
                  onClick={() => setFestivalFilter(f === festivalFilter ? null : f)}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full transition-all duration-200"
                  style={f === festivalFilter
                    ? { background: `${cd.color}30`, color: cd.color, border: `1px solid ${cd.color}50` }
                    : { background: 'rgba(30,41,59,0.7)', color: '#64748b', border: '1px solid rgba(100,116,139,0.2)' }
                  }
                >
                  {f}
                </button>
              ))}
              {cd.festivals.length > 4 && (
                <span className="text-[10px] text-slate-700">+{cd.festivals.length - 4}</span>
              )}
            </div>
          ))}
        </div>

        {/* ── Winner Banner ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={winner}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex items-center justify-center gap-3 mb-8 px-6 py-3 rounded-2xl mx-auto max-w-sm"
            style={{ background: `${winnerColor}12`, border: `1px solid ${winnerColor}35` }}
          >
            <span className="text-xl">🏆</span>
            <span className="text-sm text-slate-300">
              <span className="font-black" style={{ color: winnerColor }}>{winner}</span>
              {' '}leads in eco-recovery with{' '}
              <span className="font-bold text-white">{Math.max(cdA.recovery, cdB.recovery)}%</span>
            </span>
          </motion.div>
        </AnimatePresence>

        {/* ── Metric Bars ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl p-6 mb-6"
          style={{ background: 'rgba(10,22,40,0.9)', border: '1px solid rgba(100,116,139,0.12)' }}
        >
          <h3 className="text-sm font-bold text-slate-300 mb-6 flex items-center gap-2">
            <span className="w-1.5 h-4 rounded-full bg-emerald-400 inline-block" />
            Environmental Metrics Breakdown
          </h3>
          <div className="space-y-6">
            {metrics.map(({ key, label, unit, icon: Icon, low, high }) => {
              const valA = cdA[key], valB = cdB[key];
              const isRecovery = key === 'recovery';
              const maxVal  = isRecovery ? 100 : Math.max(valA, valB) * 1.25;
              const colorA  = scoreColor(valA, low, high, isRecovery);
              const colorB  = scoreColor(valB, low, high, isRecovery);
              const betterA = isRecovery ? valA > valB : valA < valB;

              return (
                <div key={key}>
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="w-3.5 h-3.5 text-slate-600" />
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      {label}{unit && ` (${unit})`}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {[[effectiveCityA, valA, colorA, cdA.color, betterA],
                      [effectiveCityB, valB, colorB, cdB.color, !betterA]].map(
                      ([city, val, barColor, cityColor, isBetter]) => (
                        <div key={city} className="flex items-center gap-3">
                          <div
                            className="text-xs font-semibold w-24 truncate text-right flex-shrink-0 flex items-center justify-end gap-1"
                            style={{ color: cityColor }}
                          >
                            {isBetter && (
                              <span className="text-[9px] bg-emerald-500/15 text-emerald-400 px-1 py-0.5 rounded">✓</span>
                            )}
                            {city}
                          </div>
                          <div className="flex-1 bg-slate-800/50 rounded-full h-2.5 overflow-hidden">
                            <motion.div
                              key={`${city}-${key}-${val}`}
                              initial={{ width: 0 }}
                              whileInView={{ width: `${(val / maxVal) * 100}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.85, ease: 'easeOut', delay: 0.1 }}
                              className="h-full rounded-full"
                              style={{ background: `linear-gradient(90deg, ${barColor}88, ${barColor})` }}
                            />
                          </div>
                          <span className="text-sm font-black w-10 text-right flex-shrink-0" style={{ color: barColor }}>
                            {val}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* ── Grade Cards ── */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {[[effectiveCityA, cdA], [effectiveCityB, cdB]].map(([city, cd]) => {
            const grade = getGrade(cd.recovery);
            return (
              <motion.div
                key={city}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="rounded-2xl p-5 flex items-center gap-4"
                style={{ background: `${cd.color}0d`, border: `1px solid ${cd.color}28` }}
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-xl font-black text-white flex-shrink-0"
                  style={{ background: `${cd.color}22`, border: `2px solid ${cd.color}55` }}
                >
                  {city[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-black text-white text-base truncate">{city}</div>
                  <div className="text-xs text-slate-500 mb-1 truncate">{cd.state}</div>
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full inline-block"
                    style={{ background: `${grade.color}18`, color: grade.color, border: `1px solid ${grade.color}38` }}
                  >
                    {grade.label}
                  </span>
                </div>
                <div className="ml-auto text-right flex-shrink-0">
                  <div className="text-3xl font-black" style={{ color: cd.color }}>{cd.recovery}%</div>
                  <div className="text-[10px] text-slate-600">Recovery</div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── Charts ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl p-6"
          style={{ background: 'rgba(10,22,40,0.9)', border: '1px solid rgba(100,116,139,0.12)' }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
              <span className="w-1.5 h-4 rounded-full bg-violet-400 inline-block" />
              AQI Trend — Festival Week
            </h3>
            <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(100,116,139,0.2)' }}>
              {[['bars', 'Bar Chart'], ['radar', 'Radar']].map(([id, name]) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-all duration-200"
                  style={activeTab === id
                    ? { background: 'rgba(16,185,129,0.18)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)' }
                    : { color: '#64748b', border: '1px solid transparent' }
                  }
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'bars' ? (
              <motion.div key="bars" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={trendData} barGap={3} barCategoryGap="30%">
                    <XAxis dataKey="day" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend formatter={(val) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{val}</span>} />
                    <Bar dataKey={effectiveCityA} fill={cdA.color} radius={[4, 4, 0, 0]} />
                    <Bar dataKey={effectiveCityB} fill={cdB.color} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            ) : (
              <motion.div key="radar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                    <PolarGrid stroke="#1a2840" />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Radar name={effectiveCityA} dataKey={effectiveCityA} stroke={cdA.color} fill={cdA.color} fillOpacity={0.18} strokeWidth={2} />
                    <Radar name={effectiveCityB} dataKey={effectiveCityB} stroke={cdB.color} fill={cdB.color} fillOpacity={0.18} strokeWidth={2} />
                    <Legend formatter={(val) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{val}</span>} />
                    <Tooltip content={<CustomTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
