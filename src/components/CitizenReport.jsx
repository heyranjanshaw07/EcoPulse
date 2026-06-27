import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, MapPin, Clock, AlertTriangle, CheckCircle, X, Image as ImageIcon, FileImage } from 'lucide-react';
import { hotspots } from '../data/mockData';

const reportTypes = [
  { id: 'garbage', label: 'Garbage Dump',   icon: '🗑️', desc: 'Illegal dumping or overflowing bins', color: 'amber'  },
  { id: 'smoke',   label: 'Air Pollution',  icon: '💨', desc: 'Smoke, burning waste, or heavy smog',  color: 'rose'   },
  { id: 'noise',   label: 'Noise Complaint',icon: '🔊', desc: 'Excessive noise beyond 10 PM',         color: 'violet' },
];

const severityColors = {
  High  : 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Severe: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
  Medium: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
};

const MAX_FILES   = 4;
const MAX_SIZE_MB = 5;

// ─── Drag-and-drop + click-to-browse photo uploader ──────────────────────────
function PhotoUploader({ photos, onAdd, onRemove }) {
  const inputRef     = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [sizeError, setSizeError] = useState('');

  const processFiles = useCallback((fileList) => {
    setSizeError('');
    const incoming = Array.from(fileList);

    // Filter: only images
    const images = incoming.filter(f => f.type.startsWith('image/'));

    // Size check
    const oversized = images.filter(f => f.size > MAX_SIZE_MB * 1024 * 1024);
    if (oversized.length) {
      setSizeError(`${oversized.map(f => f.name).join(', ')} exceeds ${MAX_SIZE_MB} MB limit.`);
      return;
    }

    // Max 4 total
    const remaining = MAX_FILES - photos.length;
    if (remaining <= 0) {
      setSizeError(`Maximum ${MAX_FILES} photos allowed.`);
      return;
    }

    // Build preview objects
    const toAdd = images.slice(0, remaining).map(file => ({
      id     : `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
      name   : file.name,
      sizeMB : (file.size / 1024 / 1024).toFixed(1),
    }));

    onAdd(toAdd);
  }, [photos.length, onAdd]);

  // ── Drag handlers ──────────────────────────────────────────────────────────
  const onDragOver  = (e) => { e.preventDefault(); setDragging(true);  };
  const onDragLeave = ()  => setDragging(false);
  const onDrop      = (e) => {
    e.preventDefault();
    setDragging(false);
    processFiles(e.dataTransfer.files);
  };

  // ── Click to open file picker ──────────────────────────────────────────────
  const openPicker = () => inputRef.current?.click();

  const onInputChange = (e) => {
    if (e.target.files?.length) {
      processFiles(e.target.files);
      // Reset input so same file can be re-selected
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      {/* ── Drop zone ───────────────────────────────────────────── */}
      <motion.div
        animate={dragging ? { scale: 1.02, borderColor: '#10b981' } : { scale: 1 }}
        onClick={openPicker}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`relative border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all select-none ${
          dragging
            ? 'border-emerald-400 bg-emerald-500/10'
            : photos.length >= MAX_FILES
            ? 'border-slate-700 opacity-50 cursor-not-allowed'
            : 'border-slate-700 hover:border-emerald-500/60 hover:bg-emerald-500/5'
        }`}
      >
        {/* Hidden real file input */}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={onInputChange}
          disabled={photos.length >= MAX_FILES}
        />

        <Upload className={`w-7 h-7 mx-auto mb-2 transition ${dragging ? 'text-emerald-400' : 'text-slate-500'}`} />

        {photos.length >= MAX_FILES ? (
          <p className="text-xs text-slate-500">Maximum {MAX_FILES} photos reached</p>
        ) : (
          <>
            <p className="text-sm text-slate-400">
              Drop photos here or{' '}
              <span className="text-emerald-400 font-semibold underline underline-offset-2">browse</span>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              JPG, PNG, WEBP up to {MAX_SIZE_MB} MB · max {MAX_FILES} photos
              {photos.length > 0 && ` · ${MAX_FILES - photos.length} remaining`}
            </p>
          </>
        )}
      </motion.div>

      {/* ── Size error ──────────────────────────────────────────── */}
      <AnimatePresence>
        {sizeError && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-rose-400 flex items-center gap-1.5"
          >
            ⚠️ {sizeError}
          </motion.p>
        )}
      </AnimatePresence>

      {/* ── Photo previews ──────────────────────────────────────── */}
      <AnimatePresence>
        {photos.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            {photos.map((photo) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="relative group aspect-square rounded-lg overflow-hidden border border-slate-700"
              >
                {/* Preview image */}
                <img
                  src={photo.preview}
                  alt={photo.name}
                  className="w-full h-full object-cover"
                />

                {/* Hover overlay with file info */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center p-1">
                  <FileImage className="w-4 h-4 text-white mb-1" />
                  <p className="text-white text-[10px] text-center leading-tight truncate w-full px-1">{photo.name}</p>
                  <p className="text-slate-300 text-[10px]">{photo.sizeMB} MB</p>
                </div>

                {/* Remove button */}
                <button
                  onClick={(e) => { e.stopPropagation(); onRemove(photo.id); }}
                  className="absolute top-1 right-1 w-5 h-5 bg-rose-500 hover:bg-rose-400 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition z-10"
                >
                  <X className="w-3 h-3 text-white" />
                </button>

                {/* File type badge */}
                <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-mono">
                  {photo.name.split('.').pop()?.toUpperCase()}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CitizenReport() {
  const [selected,      setSelected]      = useState(null);
  const [submitted,     setSubmitted]     = useState(false);
  const [desc,          setDesc]          = useState('');
  const [photos,        setPhotos]        = useState([]);
  const [validationMsg, setValidationMsg] = useState('');

  // Add photos (from uploader)
  const handleAddPhotos = useCallback((newPhotos) => {
    setPhotos(prev => [...prev, ...newPhotos]);
  }, []);

  // Remove a single photo by id
  const handleRemovePhoto = useCallback((id) => {
    setPhotos(prev => {
      const removed = prev.find(p => p.id === id);
      if (removed) URL.revokeObjectURL(removed.preview); // free memory
      return prev.filter(p => p.id !== id);
    });
  }, []);

  const handleSubmit = () => {
    if (!selected) {
      setValidationMsg('Please select a report type above first.');
      setTimeout(() => setValidationMsg(''), 3000);
      return;
    }
    setValidationMsg('');
    setSubmitted(true);

    // Clean up preview URLs on submit
    photos.forEach(p => URL.revokeObjectURL(p.preview));

    setTimeout(() => {
      setSubmitted(false);
      setSelected(null);
      setDesc('');
      setPhotos([]);
    }, 4000);
  };

  return (
    <section id="report" className="py-20 px-4 bg-slate-950/40">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-xs font-semibold tracking-widest text-emerald-400 uppercase">Feature 08</span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2 mb-3">Citizen Reporting Module</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Report environmental violations around you. Each report helps build our live pollution heatmap.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* ── Report Form ──────────────────────────────────────── */}
          <div className="glass-card p-6 space-y-5">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-emerald-400" />
              Submit a Report
            </h3>

            {/* Type selection */}
            <div className="space-y-3">
              {reportTypes.map((type) => (
                <div
                  key={type.id}
                  onClick={() => setSelected(type.id)}
                  className={`cursor-pointer rounded-xl border p-4 flex items-center gap-4 transition-all ${
                    selected === type.id
                      ? 'bg-emerald-500/10 border-emerald-500/50'
                      : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600'
                  }`}
                >
                  <span className="text-2xl">{type.icon}</span>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-white">{type.label}</div>
                    <div className="text-xs text-slate-400">{type.desc}</div>
                  </div>
                  {selected === type.id && <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />}
                </div>
              ))}
            </div>

            {/* ── Photo uploader (WORKING) ──────────────────────── */}
            <PhotoUploader
              photos={photos}
              onAdd={handleAddPhotos}
              onRemove={handleRemovePhoto}
            />

            {/* Description */}
            <textarea
              value={desc}
              onChange={e => setDesc(e.target.value)}
              placeholder="Describe the issue (location, intensity, time)..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition resize-none"
              rows={3}
            />

            {/* ── Submit / Success ──────────────────────────────── */}
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-3 bg-emerald-500/10 border border-emerald-500/40 rounded-xl px-4 py-3 text-emerald-400"
                >
                  <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">Report submitted! Hotspot card generated. +50 pts 🎉</p>
                    {photos.length > 0 && (
                      <p className="text-xs text-emerald-300/70 mt-0.5">{photos.length} photo{photos.length > 1 ? 's' : ''} attached</p>
                    )}
                  </div>
                </motion.div>
              ) : (
                <div className="space-y-2">
                  {validationMsg && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xs text-rose-400 text-center"
                    >
                      ⚠️ {validationMsg}
                    </motion.p>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    className={`w-full py-3 font-bold rounded-xl transition-all text-sm flex items-center justify-center gap-2 ${
                      selected
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-900 cursor-pointer'
                        : 'bg-slate-700 text-slate-400 cursor-pointer'
                    }`}
                  >
                    {selected
                      ? <>Submit Report → Generate Hotspot{photos.length > 0 && ` (${photos.length} 📷)`}</>
                      : 'Select a report type above ↑'
                    }
                  </motion.button>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Hotspot Feed ─────────────────────────────────────── */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Live Hotspot Feed
            </h3>
            {hotspots.map((spot, i) => (
              <motion.div
                key={spot.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-4 flex items-start gap-4 hover-lift"
              >
                <span className="text-2xl mt-0.5">{spot.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm text-white">{spot.type} Report</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${severityColors[spot.severity]}`}>
                      {spot.severity}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                    <MapPin className="w-3 h-3" />
                    {spot.location}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="w-3 h-3" />
                    {spot.time}
                  </div>
                </div>
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mt-1.5" />
              </motion.div>
            ))}
            <div className="text-center">
              <button className="text-xs text-emerald-400 hover:text-emerald-300 underline transition">
                View all 34 reports →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
