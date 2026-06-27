import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Share2, Wind, Volume2, Trash2, AlertTriangle, RefreshCw } from 'lucide-react';
import { timelineData } from '../data/mockData';

function generateStory(aqi, noise, waste, recovery) {
  const stories = [];

  if (aqi > 200) {
    stories.push({
      icon: Wind,
      color: 'rose',
      title: 'Hazardous Air Quality',
      body: `AQI is at ${aqi} — breathing outdoors is equivalent to smoking multiple cigarettes per hour. Vulnerable groups including children, elderly, and those with respiratory conditions should stay indoors.`,
      severity: 'Severe',
    });
  } else if (aqi > 100) {
    stories.push({
      icon: Wind,
      color: 'amber',
      title: 'Unhealthy Air Quality',
      body: `AQI at ${aqi}. Prolonged outdoor exertion may cause respiratory discomfort. N95 masks are recommended in high-density areas.`,
      severity: 'Warning',
    });
  } else {
    stories.push({
      icon: Wind,
      color: 'emerald',
      title: 'Air Quality is Acceptable',
      body: `AQI is at a healthy ${aqi}. Outdoor activities are safe for most people. Great conditions to enjoy the festivities!`,
      severity: 'Good',
    });
  }

  if (noise > 85) {
    stories.push({
      icon: Volume2,
      color: 'rose',
      title: 'Dangerous Noise Exposure',
      body: `At ${noise} dB — equivalent to a lawnmower running inside your living room. Unsafe for infants, senior citizens, and pets. Prolonged exposure beyond 2 hours may cause permanent hearing damage.`,
      severity: 'Severe',
    });
  } else if (noise > 65) {
    stories.push({
      icon: Volume2,
      color: 'amber',
      title: 'Elevated Noise Levels',
      body: `Noise at ${noise} dB — moderately elevated. Sleep disruption is likely for residents near celebration zones. Earplugs recommended for extended stays.`,
      severity: 'Warning',
    });
  }

  if (waste > 350) {
    stories.push({
      icon: Trash2,
      color: 'rose',
      title: 'Waste Surge Alert',
      body: `${waste} tonnes of waste generated today — enough to fill over ${Math.round(waste / 8)} community dumpsters. Landfill overflow risk is HIGH. Deploy emergency waste collection teams.`,
      severity: 'Severe',
    });
  } else if (waste > 200) {
    stories.push({
      icon: Trash2,
      color: 'amber',
      title: 'Increased Waste Generation',
      body: `${waste} tonnes of waste recorded — ${Math.round(waste / 120 * 100)}% above the city's daily baseline. Additional street sweepers and waste handlers are required.`,
      severity: 'Warning',
    });
  }

  if (recovery < 50) {
    stories.push({
      icon: AlertTriangle,
      color: 'rose',
      title: 'Critical Recovery Status',
      body: `Environmental recovery rate is only ${recovery}%. The city's ecosystem needs immediate intervention. Green corridors, bio-enzyme waste treatment, and noise barriers are urgently needed.`,
      severity: 'Severe',
    });
  } else if (recovery < 75) {
    stories.push({
      icon: RefreshCw,
      color: 'amber',
      title: 'Moderate Recovery',
      body: `Recovery at ${recovery}%. The environment is healing but needs support. Increase waste collection frequency and deploy mobile air purifiers in critical zones.`,
      severity: 'Warning',
    });
  } else {
    // Always show at least a positive recovery card
    stories.push({
      icon: RefreshCw,
      color: 'emerald',
      title: 'Excellent Environmental Recovery',
      body: `Recovery rate is at ${recovery}% — the city is bouncing back quickly after the festival. Eco-friendly practices and citizen efforts are making a measurable difference.`,
      severity: 'Good',
    });
  }

  return stories;
}

const colorMap = {
  rose:    { bg: 'bg-rose-500/10',    border: 'border-rose-500/30',    text: 'text-rose-400',    badge: 'bg-rose-500/20 text-rose-300' },
  amber:   { bg: 'bg-amber-500/10',   border: 'border-amber-500/30',   text: 'text-amber-400',   badge: 'bg-amber-500/20 text-amber-300' },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300' },
};

export default function AIStorytelling() {
  const [dayIdx, setDayIdx] = useState(7);
  const days = [-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7];
  const day = days[dayIdx];
  const data = timelineData[String(day)];
  const stories = generateStory(data.aqi, data.noise, data.waste, data.recovery);

  const shareText = (story) =>
    `🌿 EcoPulse Festival Alert:\n${story.title}\n${story.body}\n\n#EcoPulse #FestivalImpact #Environment`;

  return (
    <section id="stories" className="py-20 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-xs font-semibold tracking-widest text-emerald-400 uppercase">Feature 05</span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2 mb-3">AI Storytelling Engine</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Intelligent narrative cards that translate complex metrics into human-friendly impact stories.
          </p>
        </motion.div>

        {/* Day selector */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <span className="text-sm text-slate-400">Festival Day:</span>
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl p-1">
            <button onClick={() => setDayIdx(Math.max(0, dayIdx - 1))} className="px-3 py-1.5 text-slate-400 hover:text-white rounded-lg text-sm transition">‹</button>
            <span className="px-4 py-1 bg-slate-700 rounded-lg text-sm font-bold text-white min-w-[60px] text-center">
              {day > 0 ? `+${day}` : day}
            </span>
            <button onClick={() => setDayIdx(Math.min(14, dayIdx + 1))} className="px-3 py-1.5 text-slate-400 hover:text-white rounded-lg text-sm transition">›</button>
          </div>
        </div>

        {/* Story cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={day}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {stories.map((story, i) => {
              const c = colorMap[story.color];
              const Icon = story.icon;
              const text = shareText(story);
              const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
              const twitterUrl  = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className={`${c.bg} border ${c.border} rounded-2xl p-6 hover-lift`}
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${c.bg} border ${c.border}`}>
                      <Icon className={`w-5 h-5 ${c.text}`} />
                    </div>
                    <div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${c.badge}`}>{story.severity}</span>
                      <h3 className="font-bold text-white mt-1">{story.title}</h3>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed mb-5">{story.body}</p>
                  <div className="flex gap-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600/20 hover:bg-green-600/30 border border-green-600/30 text-green-400 text-xs rounded-lg transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                    <a
                      href={twitterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600/20 hover:bg-sky-600/30 border border-sky-600/30 text-sky-400 text-xs rounded-lg transition"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Share
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
