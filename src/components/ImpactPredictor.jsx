import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Wind, Volume2, Trash2, AlertOctagon, CheckCircle, Info } from 'lucide-react';

const cities    = ['Kolkata', 'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Patna'];
const festivals = ['Diwali', 'Durga Puja', 'Ganesh Chaturthi', 'Holi', 'Navratri', 'Eid', 'Christmas', 'Chhath'];
const weathers  = ['Clear', 'Partly Cloudy', 'Foggy', 'Windy', 'Humid'];

function computePrediction(form) {
  const base = { kolkata: 80, delhi: 150, mumbai: 120, bangalore: 60, chennai: 90, hyderabad: 85, pune: 75, patna: 140 };
  const cityKey    = form.city.toLowerCase();
  const baseAqi    = base[cityKey] || 100;
  const crowdFactor    = form.crowd    / 50000;
  const crackerFactor  = form.crackers / 10;
  const durationFactor = form.duration / 3;
  const weatherPenalty = form.weather === 'Foggy' ? 1.4 : form.weather === 'Humid' ? 1.2 : form.weather === 'Windy' ? 0.85 : 1.0;

  const aqiIncrease   = Math.round(baseAqi * crackerFactor * weatherPenalty * 1.8);
  const noiseIncrease = Math.round(15 + crackerFactor * 35 * durationFactor);
  const wasteGen      = Math.round(crowdFactor * 80 * durationFactor);
  const riskScore     = Math.min(100, Math.round(
    (aqiIncrease / 300) * 40 + (noiseIncrease / 50) * 30 + (wasteGen / 400) * 30
  ));
  return { aqiIncrease, noiseIncrease, wasteGen, riskScore };
}

function RiskGauge({ score }) {
  const angle = -135 + (score / 100) * 270;
  const color = score < 35 ? '#10b981' : score < 65 ? '#f59e0b' : '#f43f5e';
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-20 overflow-hidden">
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full border-8 border-slate-700/60"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 55%, 0 55%)' }}
        />
        <motion.div
          initial={{ rotate: -135 }}
          animate={{ rotate: angle }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="absolute bottom-0 left-1/2 origin-bottom"
          style={{ transformOrigin: '50% 100%', marginLeft: -1 }}
        >
          <div className="w-0.5 h-14 rounded-full" style={{ background: color }} />
        </motion.div>
      </div>
      <motion.div
        key={score}
        initial={{ opacity: 0, scale: 1.3 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.8 }}
        className="text-4xl font-black mt-1"
        style={{ color }}
      >
        {score}
      </motion.div>
      <div className="text-xs text-slate-400">Risk Score / 100</div>
      <div className="text-xs font-semibold mt-1" style={{ color }}>
        {score < 35 ? '✅ Low Risk' : score < 65 ? '⚠️ Moderate Risk' : '🔴 High Risk'}
      </div>
    </div>
  );
}

export default function ImpactPredictor() {
  // Pre-filled defaults so predict works immediately on first click
  const [form, setForm] = useState({
    city: 'Kolkata', festival: 'Diwali', crowd: 100000, crackers: 7, weather: 'Clear', duration: 3,
  });
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handle = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const predict = () => {
    // Validate
    if (!form.city || !form.festival || !form.weather) {
      setError('Please select City, Festival, and Weather to generate a prediction.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      setResult(computePrediction(form));
      setLoading(false);
    }, 1200);
  };

  const inputCls = 'w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition';
  const labelCls = 'block text-xs text-slate-400 mb-1.5 font-medium';

  return (
    <section id="predictor" className="py-20 px-4 bg-slate-950/40">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-xs font-semibold tracking-widest text-emerald-400 uppercase">Feature 03</span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2 mb-3">Festival Impact Predictor</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Fill in festival parameters to generate a comprehensive AI environmental impact forecast.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* ── Form ─────────────────────────────────────────── */}
          <div className="lg:col-span-3 glass-card p-6 space-y-5">

            {/* Error banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3 text-rose-400 text-xs"
                >
                  <Info className="w-4 h-4 flex-shrink-0" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>City *</label>
                <select className={inputCls} value={form.city} onChange={e => handle('city', e.target.value)}>
                  <option value="">Select city</option>
                  {cities.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Festival *</label>
                <select className={inputCls} value={form.festival} onChange={e => handle('festival', e.target.value)}>
                  <option value="">Select festival</option>
                  {festivals.map(f => <option key={f}>{f}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className={labelCls}>
                Crowd Size: <span className="text-emerald-400 font-bold">{(form.crowd / 1000).toFixed(0)}K people</span>
              </label>
              <input type="range" min={5000} max={500000} step={5000} value={form.crowd}
                onChange={e => handle('crowd', Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1"><span>5K</span><span>250K</span><span>500K</span></div>
            </div>

            <div>
              <label className={labelCls}>
                Firecracker Intensity: <span className="text-amber-400 font-bold">{form.crackers}/10</span>
              </label>
              <input type="range" min={0} max={10} step={1} value={form.crackers}
                onChange={e => handle('crackers', Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1"><span>None</span><span>Moderate</span><span>Heavy</span></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Weather *</label>
                <select className={inputCls} value={form.weather} onChange={e => handle('weather', e.target.value)}>
                  <option value="">Select weather</option>
                  {weathers.map(w => <option key={w}>{w}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Duration: <span className="text-emerald-400 font-bold">{form.duration} days</span></label>
                <input type="range" min={1} max={10} value={form.duration}
                  onChange={e => handle('duration', Number(e.target.value))}
                  className="w-full mt-2 accent-emerald-500"
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={predict}
              disabled={loading}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-900 font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-sm"
            >
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing festival impact...</>
                : '⚡ Generate Prediction →'
              }
            </motion.button>
          </div>

          {/* ── Results ──────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">

                  {/* Risk gauge */}
                  <div className="glass-card p-5 flex justify-center">
                    <RiskGauge score={result.riskScore} />
                  </div>

                  {/* Metric cards */}
                  {[
                    { icon: Wind,    label: 'AQI Increase',    val: `+${result.aqiIncrease}`,    unit: 'pts', severe: result.aqiIncrease > 100,   warn: result.aqiIncrease > 50 },
                    { icon: Volume2, label: 'Noise Increase',  val: `+${result.noiseIncrease}`,  unit: 'dB',  severe: result.noiseIncrease > 25,  warn: result.noiseIncrease > 15 },
                    { icon: Trash2,  label: 'Waste Generated', val: `${result.wasteGen}`,         unit: 'T',   severe: result.wasteGen > 200,       warn: result.wasteGen > 100 },
                  ].map(({ icon: Icon, label, val, unit, severe, warn }) => {
                    const color = severe ? 'rose' : warn ? 'amber' : 'emerald';
                    const cls   = { rose: 'border-rose-500/30 text-rose-400', amber: 'border-amber-500/30 text-amber-400', emerald: 'border-emerald-500/30 text-emerald-400' }[color];
                    return (
                      <motion.div key={label} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                        className={`glass-card p-4 flex items-center gap-4 border ${cls}`}
                      >
                        <Icon className={`w-5 h-5 ${cls.split(' ')[1]}`} />
                        <div className="flex-1">
                          <div className="text-xs text-slate-400">{label}</div>
                          <div className={`text-xl font-black ${cls.split(' ')[1]}`}>
                            {val} <span className="text-sm font-medium text-slate-400">{unit}</span>
                          </div>
                        </div>
                        {!severe ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <AlertOctagon className={`w-4 h-4 ${cls.split(' ')[1]}`} />}
                      </motion.div>
                    );
                  })}

                  {/* City + festival summary */}
                  <div className="glass-card px-4 py-3 text-xs text-slate-400 text-center">
                    📍 {form.festival} · {form.city} · {form.duration}d · {form.weather} weather
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px] border border-dashed border-slate-700"
                >
                  <div className="text-4xl mb-4">⚡</div>
                  <p className="text-slate-400 text-sm font-medium mb-1">Ready to predict</p>
                  <p className="text-slate-500 text-xs">
                    {loading ? 'Calculating...' : 'Select parameters above and click Generate →'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
