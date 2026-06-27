import { motion } from 'framer-motion';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  ComposedChart, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend
} from 'recharts';
import { analyticsTrend } from '../data/mockData';
import { BarChart2 } from 'lucide-react';

const tooltipStyle = {
  contentStyle: { background: '#1e293b', border: '1px solid #334155', borderRadius: 8 },
  labelStyle: { color: '#94a3b8', fontSize: 11 },
  itemStyle: { fontSize: 12 },
};

function ChartCard({ title, subtitle, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-card p-5"
    >
      <div className="mb-4">
        <div className="font-semibold text-white text-sm">{title}</div>
        <div className="text-xs text-slate-400 mt-0.5">{subtitle}</div>
      </div>
      {children}
    </motion.div>
  );
}

export default function Analytics() {
  return (
    <section id="analytics" className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-xs font-semibold tracking-widest text-emerald-400 uppercase">Feature 09</span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2 mb-3">Dashboard Analytics</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Multi-metric trend analysis across the complete festival lifecycle using interactive charts.
          </p>
        </motion.div>

        {/* Summary stat bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Peak AQI',     value: '247', delta: '+244%', color: 'rose' },
            { label: 'Peak Noise',   value: '96 dB', delta: '+78%', color: 'amber' },
            { label: 'Peak Waste',   value: '480 T', delta: '+300%', color: 'rose' },
            { label: 'Recovery',     value: '94%', delta: 'Day +7', color: 'emerald' },
          ].map(({ label, value, delta, color }) => (
            <div key={label} className={`glass-card p-4 border ${color === 'rose' ? 'border-rose-500/20' : color === 'amber' ? 'border-amber-500/20' : 'border-emerald-500/20'}`}>
              <div className="text-xs text-slate-400 mb-1">{label}</div>
              <div className={`text-2xl font-black ${color === 'rose' ? 'text-rose-400' : color === 'amber' ? 'text-amber-400' : 'text-emerald-400'}`}>{value}</div>
              <div className="text-xs text-slate-500 mt-1">{delta}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AQI Trend Line Chart */}
          <ChartCard title="Air Quality Index (AQI) Trend" subtitle="Full festival timeline — Day -7 to Day +7">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={analyticsTrend}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="aqi" stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 4, fill: '#f43f5e' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Noise Bar Chart */}
          <ChartCard title="Noise Level (dB)" subtitle="Ambient sound pressure across festival days">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analyticsTrend}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="noise" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Waste Area Chart */}
          <ChartCard title="Waste Generation (Metric Tonnes)" subtitle="Daily solid waste volume across the city">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={analyticsTrend}>
                <defs>
                  <linearGradient id="wasteGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="waste" stroke="#8b5cf6" strokeWidth={2} fill="url(#wasteGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Recovery Composed Chart */}
          <ChartCard title="Environmental Recovery Rate (%)" subtitle="AQI + Waste recovery composite score">
            <ResponsiveContainer width="100%" height={200}>
              <ComposedChart data={analyticsTrend}>
                <defs>
                  <linearGradient id="recovGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="recovery" stroke="#10b981" strokeWidth={2} fill="url(#recovGrad)" />
                <Line type="monotone" dataKey="recovery" stroke="#10b981" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Data Note */}
        <div className="mt-6 flex items-center gap-2 text-xs text-slate-500 justify-center">
          <BarChart2 className="w-3.5 h-3.5" />
          Data based on Kolkata Durga Puja 2024 environmental monitoring records
        </div>
      </div>
    </section>
  );
}
