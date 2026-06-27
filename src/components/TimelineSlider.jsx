import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wind, Volume2, Trash2, Zap, TrendingUp,
  ChevronLeft, ChevronRight, Play, Pause, RotateCcw, MapPin, ChevronDown, Sparkles
} from 'lucide-react';
import { cityData } from '../data/mockData';

// ── Data helpers ──────────────────────────────────────────────────────────────

// All unique states (with their cities)
const stateMap = {};
Object.entries(cityData).forEach(([city, d]) => {
  if (!stateMap[d.state]) stateMap[d.state] = [];
  stateMap[d.state].push({ city, ...d });
});
const allStates = Object.keys(stateMap).sort();

// Get festivals for a state (union of all cities in that state)
function getFestivalsForState(state) {
  const cities = stateMap[state] || [];
  const festSet = new Set();
  cities.forEach(c => c.festivals.forEach(f => festSet.add(f)));
  return [...festSet].sort();
}

// Get aggregate metrics for state + festival (average across matching cities)
function getStateMetrics(state, festival) {
  const cities = (stateMap[state] || []).filter(c =>
    !festival || c.festivals.includes(festival)
  );
  if (cities.length === 0) return stateMap[state]?.[0] || { aqi: 150, noise: 70, waste: 250, carbon: 55, recovery: 70 };
  const avg = (key) => Math.round(cities.reduce((s, c) => s + c[key], 0) / cities.length);
  return {
    aqi:      avg('aqi'),
    noise:    avg('noise'),
    waste:    avg('waste'),
    carbon:   avg('carbon'),
    recovery: avg('recovery'),
    color:    cities[0].color,
  };
}

// Get a representative color for state (first city's color)
function getStateColor(state) {
  return stateMap[state]?.[0]?.color || '#10b981';
}

// Build 15-day timeline from peak metrics
function buildTimeline(metrics) {
  const { aqi, noise, waste, carbon, recovery } = metrics;
  const days   = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];
  const upScale = [0.27, 0.41, 0.60, 0.73, 0.85, 0.93, 0.98, 1.0, 0.95, 0.86, 0.74, 0.63, 0.52, 0.40, 0.30];
  const result = {};
  days.forEach((d, i) => {
    const s = upScale[i];
    result[String(d)] = {
      aqi:      Math.round(aqi      * s),
      noise:    Math.round(noise    * s),
      waste:    Math.round(waste    * s),
      carbon:   Math.round(carbon   * s),
      recovery: Math.max(10, Math.round(
        d <= 0
          ? recovery * (1 - 0.62 * (i / 7))
          : recovery * (0.38 + 0.62 * ((i - 7) / 7))
      )),
    };
  });
  return result;
}

// Festival emoji map
const festEmoji = {
  'Diwali': '🪔', 'Holi': '🎨', 'Navratri': '🕺', 'Durga Puja': '🙏',
  'Ganesh Chaturthi': '🐘', 'Chhath Puja': '☀️', 'Bihu': '🥁',
  'Onam': '🌺', 'Pongal': '🌾', 'Baisakhi': '🌾', 'Dasara': '👑',
  'Eid ul-Fitr': '🌙', 'Christmas': '🎄', 'Kumbh Mela': '🙏',
  'Rath Yatra': '🚂', 'Lohri': '🔥', 'Makar Sankranti': '🪁',
  'Bathukamma': '🌸', 'Ugadi': '🌸', 'Losar': '🎊',
  'Hornbill Festival': '🐦', 'Carnival': '🎭',
};
function getFestEmoji(name) { return festEmoji[name] || '🎉'; }

const days = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];
const PLAY_INTERVAL = 900;

function getColor(metric, value) {
  if (metric === 'aqi')      return value < 100 ? 'text-emerald-400' : value < 200 ? 'text-amber-400' : 'text-rose-400';
  if (metric === 'noise')    return value < 65  ? 'text-emerald-400' : value < 85  ? 'text-amber-400' : 'text-rose-400';
  if (metric === 'waste')    return value < 200 ? 'text-emerald-400' : value < 350 ? 'text-amber-400' : 'text-rose-400';
  if (metric === 'carbon')   return value < 40  ? 'text-emerald-400' : value < 70  ? 'text-amber-400' : 'text-rose-400';
  if (metric === 'recovery') return value > 80  ? 'text-emerald-400' : value > 55  ? 'text-amber-400' : 'text-rose-400';
  return 'text-slate-300';
}
function getBg(metric, value) {
  if (metric === 'aqi')      return value < 100 ? 'bg-emerald-500/10' : value < 200 ? 'bg-amber-500/10' : 'bg-rose-500/10';
  if (metric === 'noise')    return value < 65  ? 'bg-emerald-500/10' : value < 85  ? 'bg-amber-500/10' : 'bg-rose-500/10';
  if (metric === 'waste')    return value < 200 ? 'bg-emerald-500/10' : value < 350 ? 'bg-amber-500/10' : 'bg-rose-500/10';
  if (metric === 'carbon')   return value < 40  ? 'bg-emerald-500/10' : value < 70  ? 'bg-amber-500/10' : 'bg-rose-500/10';
  if (metric === 'recovery') return value > 80  ? 'bg-emerald-500/10' : value > 55  ? 'bg-amber-500/10' : 'bg-rose-500/10';
  return 'bg-slate-700/30';
}
function getBorderColor(metric, value) {
  if (metric === 'aqi')      return value < 100 ? 'border-emerald-500/30' : value < 200 ? 'border-amber-500/30' : 'border-rose-500/30';
  if (metric === 'noise')    return value < 65  ? 'border-emerald-500/30' : value < 85  ? 'border-amber-500/30' : 'border-rose-500/30';
  if (metric === 'waste')    return value < 200 ? 'border-emerald-500/30' : value < 350 ? 'border-amber-500/30' : 'border-rose-500/30';
  if (metric === 'carbon')   return value < 40  ? 'border-emerald-500/30' : value < 70  ? 'border-amber-500/30' : 'border-rose-500/30';
  if (metric === 'recovery') return value > 80  ? 'border-emerald-500/30' : value > 55  ? 'border-amber-500/30' : 'border-rose-500/30';
  return 'border-slate-700/50';
}

const metricDefs = [
  { key: 'aqi',      label: 'Air Quality Index', unit: 'AQI', icon: Wind,       desc: 'PM2.5 + PM10 composite' },
  { key: 'noise',    label: 'Noise Level',        unit: 'dB',  icon: Volume2,    desc: 'Avg decibels citywide' },
  { key: 'waste',    label: 'Waste Generated',    unit: 'T',   icon: Trash2,     desc: 'Metric tonnes per day' },
  { key: 'carbon',   label: 'Carbon Score',       unit: 'pts', icon: Zap,        desc: 'Relative emission index' },
  { key: 'recovery', label: 'Recovery Rate',      unit: '%',   icon: TrendingUp, desc: 'Environmental rebound %' },
];

// ── Generic Selector Dropdown ─────────────────────────────────────────────────
function SelectorDropdown({ label, icon: Icon, value, placeholder, items, renderItem, renderTrigger, accentColor, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border transition-all hover:scale-[1.02] min-w-[180px]"
        style={{
          background: value ? `${accentColor}12` : 'rgba(15,28,46,0.9)',
          borderColor: value ? `${accentColor}40` : 'rgba(100,116,139,0.25)',
        }}
      >
        <Icon className="w-4 h-4 flex-shrink-0" style={{ color: value ? accentColor : '#64748b' }} />
        <div className="flex-1 text-left">
          {value ? renderTrigger(value) : (
            <span className="text-sm text-slate-500">{placeholder}</span>
          )}
        </div>
        <ChevronDown
          className="w-4 h-4 text-slate-500 ml-1 transition-transform flex-shrink-0"
          style={{ transform: open ? 'rotate(180deg)' : 'none' }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full mt-2 left-0 z-50 rounded-2xl shadow-2xl overflow-hidden min-w-[240px]"
            style={{ background: '#0a1628', border: '1px solid rgba(100,116,139,0.25)' }}
          >
            <div className="p-2 max-h-64 overflow-y-auto custom-scrollbar">
              {items.map(item => renderItem(item, () => { onSelect(item); setOpen(false); }, value))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function TimelineSlider() {
  const [selectedState,   setSelectedState]   = useState('West Bengal');
  const [selectedFestival, setSelectedFestival] = useState('Durga Puja');
  const [dayIdx,   setDayIdx]     = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const intervalRef = useRef(null);

  // Derive festivals list whenever state changes
  const festivalsForState = getFestivalsForState(selectedState);

  // If the current festival isn't in the new state, auto-pick the first one
  useEffect(() => {
    if (selectedState && !festivalsForState.includes(selectedFestival)) {
      setSelectedFestival(festivalsForState[0] || null);
    }
  }, [selectedState]);

  // Compute metrics & timeline
  const metrics      = getStateMetrics(selectedState, selectedFestival);
  const accentColor  = metrics.color || getStateColor(selectedState);
  const timelineData = buildTimeline(metrics);

  const currentDay = days[dayIdx];
  const data       = timelineData[String(currentDay)];
  const progress   = (dayIdx / (days.length - 1)) * 100;

  const phaseLabel = currentDay < 0 ? 'Pre-Event' : currentDay === 0 ? '🎆 Peak Festival' : 'Post-Event';
  const phaseColor = currentDay < 0 ? 'text-emerald-400' : currentDay === 0 ? 'text-rose-400' : 'text-amber-400';
  const phaseBg    = currentDay < 0 ? 'bg-emerald-500/15 border-emerald-500/30' : currentDay === 0 ? 'bg-rose-500/15 border-rose-500/30' : 'bg-amber-500/15 border-amber-500/30';
  const trackColor = currentDay < 0 ? '#10b981' : currentDay === 0 ? '#f43f5e' : '#f59e0b';

  // How many cities in the state celebrate this festival
  const matchingCities = (stateMap[selectedState] || []).filter(c =>
    !selectedFestival || c.festivals.includes(selectedFestival)
  );

  const stopPlay = useCallback(() => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    setIsPlaying(false);
  }, []);

  const startPlay = useCallback(() => {
    setDayIdx(prev => prev >= days.length - 1 ? 0 : prev);
    setIsPlaying(true);
    setHasStarted(true);
  }, []);

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setDayIdx(prev => {
          if (prev >= days.length - 1) { stopPlay(); return prev; }
          return prev + 1;
        });
      }, PLAY_INTERVAL);
    } else { clearInterval(intervalRef.current); }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, stopPlay]);

  function handleReset() { stopPlay(); setDayIdx(0); setHasStarted(false); }
  function handleGoToggle() { isPlaying ? stopPlay() : startPlay(); }
  const isAtEnd = dayIdx >= days.length - 1;

  function handleStateChange(state) {
    stopPlay();
    setSelectedState(state);
    setDayIdx(0);
    setHasStarted(false);
  }
  function handleFestivalChange(festival) {
    stopPlay();
    setSelectedFestival(festival);
    setDayIdx(0);
    setHasStarted(false);
  }

  return (
    <section id="timeline" className="py-24 px-4 relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-700/40 to-transparent" />
        <motion.div
          className="absolute inset-0"
          animate={{ background: `radial-gradient(ellipse 70% 50% at 50% 50%, ${accentColor}07, transparent)` }}
          transition={{ duration: 0.8 }}
        />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
            Feature 01
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-white mt-2 mb-3">
            Festival <span className="gradient-text">Timeline</span> Slider
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-base">
            Choose a <span className="text-white font-semibold">State</span> and a{' '}
            <span className="text-white font-semibold">Festival</span> — then watch how
            environmental metrics evolve day by day.
          </p>
        </motion.div>

        {/* ── Selector Row ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6"
        >
          {/* Step 1 — State */}
          <div className="flex flex-col gap-1.5 flex-1">
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-1">
              Step 1 · State / UT
            </span>
            <SelectorDropdown
              label="State"
              icon={MapPin}
              value={selectedState}
              placeholder="Select a state…"
              accentColor={accentColor}
              items={allStates}
              onSelect={handleStateChange}
              renderTrigger={(state) => (
                <div>
                  <div className="text-sm font-bold text-white leading-tight truncate">{state}</div>
                  <div className="text-[10px] text-slate-500 leading-tight">
                    {stateMap[state]?.length} {stateMap[state]?.length === 1 ? 'city' : 'cities'}
                  </div>
                </div>
              )}
              renderItem={(state, select, active) => (
                <button
                  key={state}
                  onClick={select}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all"
                  style={{
                    background: active === state ? `${getStateColor(state)}18` : 'transparent',
                    border: active === state ? `1px solid ${getStateColor(state)}40` : '1px solid transparent',
                  }}
                >
                  <div
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                    style={{ background: `${getStateColor(state)}28`, border: `1.5px solid ${getStateColor(state)}` }}
                  >
                    {state[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{state}</div>
                    <div className="text-[10px] text-slate-600">
                      {stateMap[state]?.length} cities · {getFestivalsForState(state).length} festivals
                    </div>
                  </div>
                </button>
              )}
            />
          </div>

          {/* Arrow */}
          <div className="hidden sm:flex items-end pb-1">
            <motion.div
              animate={{ x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-slate-700 text-lg font-black"
            >→</motion.div>
          </div>

          {/* Step 2 — Festival */}
          <div className="flex flex-col gap-1.5 flex-1">
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-1">
              Step 2 · Festival
            </span>
            <SelectorDropdown
              label="Festival"
              icon={Sparkles}
              value={selectedFestival}
              placeholder={selectedState ? 'Select a festival…' : 'Select state first'}
              accentColor={accentColor}
              items={festivalsForState}
              onSelect={handleFestivalChange}
              renderTrigger={(fest) => (
                <div>
                  <div className="text-sm font-bold text-white leading-tight">
                    {getFestEmoji(fest)} {fest}
                  </div>
                  <div className="text-[10px] text-slate-500 leading-tight">
                    {matchingCities.length} {matchingCities.length === 1 ? 'city' : 'cities'} celebrate this
                  </div>
                </div>
              )}
              renderItem={(fest, select, active) => (
                <button
                  key={fest}
                  onClick={select}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all"
                  style={{
                    background: active === fest ? `${accentColor}18` : 'transparent',
                    border: active === fest ? `1px solid ${accentColor}40` : '1px solid transparent',
                  }}
                >
                  <span className="text-lg w-7 text-center flex-shrink-0">{getFestEmoji(fest)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{fest}</div>
                    <div className="text-[10px] text-slate-600">
                      {(stateMap[selectedState] || []).filter(c => c.festivals.includes(fest)).length} cities
                    </div>
                  </div>
                </button>
              )}
            />
          </div>

          {/* Info badge — how many cities are averaged */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-1 opacity-0 select-none">
              Info
            </span>
            <div
              className="px-4 py-2.5 rounded-2xl border text-center h-full flex flex-col justify-center min-w-[130px]"
              style={{ background: `${accentColor}08`, borderColor: `${accentColor}25` }}
            >
              <div className="text-2xl font-black" style={{ color: accentColor }}>
                {matchingCities.length}
              </div>
              <div className="text-[10px] text-slate-600 leading-tight">
                {matchingCities.length === 1 ? 'city' : 'cities'} averaged
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Main Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-8"
        >
          {/* Day display row */}
          <div className="flex items-center justify-between mb-6">
            <motion.button
              whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
              onClick={() => { stopPlay(); setDayIdx(Math.max(0, dayIdx - 1)); }}
              disabled={dayIdx === 0}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-300 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(100,116,139,0.2)' }}
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>

            <div className="text-center flex-1 px-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${selectedState}-${selectedFestival}-${currentDay}`}
                  initial={{ opacity: 0, y: -16, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 16, scale: 0.85 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center gap-2"
                >
                  <div className="text-5xl font-black text-white tabular-nums">
                    Day {currentDay > 0 ? `+${currentDay}` : currentDay}
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${phaseBg} ${phaseColor}`}>
                    {phaseLabel}
                  </span>
                  {/* State + Festival labels */}
                  <div className="flex items-center gap-2 flex-wrap justify-center mt-1">
                    <span
                      className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                      style={{ background: `${accentColor}15`, color: accentColor, border: `1px solid ${accentColor}30` }}
                    >
                      <MapPin className="w-2.5 h-2.5 inline mr-1" />
                      {selectedState}
                    </span>
                    {selectedFestival && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {getFestEmoji(selectedFestival)} {selectedFestival}
                      </span>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <motion.button
              whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
              onClick={() => { stopPlay(); setDayIdx(Math.min(days.length - 1, dayIdx + 1)); }}
              disabled={dayIdx === days.length - 1}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-300 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(100,116,139,0.2)' }}
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Progress bar */}
          <div className="relative mb-3">
            <div className="w-full h-1.5 rounded-full mb-3 overflow-hidden" style={{ background: 'rgba(30,41,59,0.8)' }}>
              <motion.div
                className="h-full rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                style={{ background: `linear-gradient(90deg, #10b981, ${trackColor})` }}
              />
            </div>
            <input
              type="range"
              min={0} max={days.length - 1} value={dayIdx}
              onChange={(e) => { stopPlay(); setDayIdx(Number(e.target.value)); }}
              className="w-full"
              style={{ background: `linear-gradient(to right, ${trackColor} 0%, ${trackColor} ${progress}%, #1e293b ${progress}%, #1e293b 100%)` }}
            />
          </div>

          {/* Phase tick labels */}
          <div className="flex justify-between text-xs text-slate-500 mb-8 px-1">
            <span className="flex flex-col items-start gap-0.5">
              <span>Day -7</span><span className="text-emerald-400/70 font-medium">Pre</span>
            </span>
            <span className="flex flex-col items-center gap-0.5">
              <span>Day 0</span><span className="text-rose-400/70 font-medium">Peak 🎆</span>
            </span>
            <span className="flex flex-col items-end gap-0.5">
              <span>Day +7</span><span className="text-amber-400/70 font-medium">Post</span>
            </span>
          </div>

          {/* GO / PAUSE / RESET */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <AnimatePresence>
              {hasStarted && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8, x: -10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: -10 }}
                  whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
                  onClick={handleReset}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-slate-400 hover:text-white font-semibold text-sm transition-all"
                  style={{ background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(100,116,139,0.2)' }}
                >
                  <RotateCcw className="w-4 h-4" /> Reset
                </motion.button>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
              onClick={handleGoToggle}
              className="relative inline-flex items-center gap-2.5 px-8 py-3 rounded-2xl font-black text-base overflow-hidden group"
              style={isPlaying
                ? { background: 'rgba(244,63,94,0.15)', border: '1.5px solid rgba(244,63,94,0.4)', color: '#f87171' }
                : isAtEnd
                  ? { background: 'rgba(16,185,129,0.15)', border: '1.5px solid rgba(16,185,129,0.4)', color: '#34d399' }
                  : { background: 'linear-gradient(135deg,#10b981,#06b6d4)', border: 'none', color: '#0f172a' }
              }
            >
              {!isPlaying && !isAtEnd && (
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              )}
              {isPlaying ? <><Pause className="w-5 h-5" /> Pause</>
                : isAtEnd ? <><RotateCcw className="w-5 h-5" /> Replay</>
                : <><Play className="w-5 h-5 fill-current" /> Go</>}
            </motion.button>

            <AnimatePresence>
              {isPlaying && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, x: 10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: 10 }}
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs text-emerald-400 font-semibold"
                  style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)' }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Playing
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {metricDefs.map(({ key, label, unit, icon: Icon, desc }) => (
              <motion.div
                key={key}
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className={`rounded-2xl p-4 border ${getBorderColor(key, data[key])} ${getBg(key, data[key])} relative overflow-hidden`}
              >
                <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
                  style={{ background: `linear-gradient(90deg, transparent, currentColor, transparent)` }} />
                <div className="flex items-center gap-2 mb-3">
                  <Icon className={`w-4 h-4 ${getColor(key, data[key])}`} />
                  <span className="text-xs text-slate-400 font-medium leading-tight">{label}</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${selectedState}-${selectedFestival}-${key}-${currentDay}`}
                    initial={{ opacity: 0, y: 12, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.85 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className={`text-2xl font-black tabular-nums ${getColor(key, data[key])}`}
                  >
                    {data[key]}
                    <span className="text-xs font-medium ml-1 text-slate-500">{unit}</span>
                  </motion.div>
                </AnimatePresence>
                <div className="text-[10px] text-slate-600 mt-1.5">{desc}</div>
              </motion.div>
            ))}
          </div>

          {/* Day progress dots */}
          <div className="flex items-center justify-center gap-1 mt-6 flex-wrap">
            {days.map((d, i) => (
              <motion.button
                key={d}
                onClick={() => { stopPlay(); setDayIdx(i); }}
                whileHover={{ scale: 1.3 }} whileTap={{ scale: 0.9 }}
                title={`Day ${d > 0 ? '+' + d : d}`}
                className="rounded-full transition-all duration-300"
                style={{
                  width:  i === dayIdx ? 20 : 8,
                  height: 8,
                  background: i === dayIdx ? trackColor : i < dayIdx ? `${trackColor}60` : 'rgba(100,116,139,0.3)',
                  boxShadow: i === dayIdx ? `0 0 8px ${trackColor}` : 'none',
                }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
