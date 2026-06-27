import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ChevronDown, Wind, Volume2, Trash2 } from 'lucide-react';

// ── Zone color system ─────────────────────────────────────────────────────────
const zoneColors = {
  green:  { fill: 'rgba(16,185,129,0.28)',  stroke: '#10b981', label: 'Healthy'  },
  yellow: { fill: 'rgba(245,158,11,0.28)',  stroke: '#f59e0b', label: 'Moderate' },
  red:    { fill: 'rgba(244,63,94,0.32)',   stroke: '#f43f5e', label: 'Critical' },
};

const phaseLabels = {
  before: 'Pre-Festival (Day −3)',
  during: 'Peak Festival (Day 0)',
  after:  'Recovery (Day +5)',
};

// ── City Map Data ─────────────────────────────────────────────────────────────
// Each city has: name, state, festival, accentColor, metrics, svgConfig, zones
const cityMaps = {
  Kolkata: {
    state: 'West Bengal', festival: 'Durga Puja', color: '#10b981',
    metrics: { before: { aqi: 88, noise: 60, waste: 150 }, during: { aqi: 178, noise: 82, waste: 320 }, after: { aqi: 112, noise: 66, waste: 195 } },
    svg: {
      water: <path d="M 15 0 Q 20 115 18 230" stroke="#1e40af" strokeWidth="8" fill="none" opacity="0.4" />,
      waterLabel: <text x="4" y="120" fill="#3b82f6" fontSize="6" opacity="0.7" transform="rotate(-90,4,120)">Hooghly</text>,
      landmark: <rect x="120" y="105" width="18" height="18" rx="2" fill="#1e293b" stroke="#334155" strokeWidth="1" />,
      landmarkLabel: <text x="129" y="130" textAnchor="middle" fill="#475569" fontSize="5.5">Victoria</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'Esplanade',   x:40,  y:30,  r:38, level:'green' },
        { id:'z2', label:'Salt Lake',   x:150, y:45,  r:30, level:'green' },
        { id:'z3', label:'Howrah',      x:35,  y:110, r:32, level:'green' },
        { id:'z4', label:'Gariahat',    x:130, y:120, r:28, level:'yellow' },
        { id:'z5', label:'Dum Dum',     x:210, y:60,  r:26, level:'green' },
        { id:'z6', label:'Tollygunge',  x:90,  y:170, r:25, level:'green' },
      ],
      during: [
        { id:'z1', label:'Esplanade',   x:40,  y:30,  r:55, level:'red' },
        { id:'z2', label:'Salt Lake',   x:150, y:45,  r:45, level:'red' },
        { id:'z3', label:'Howrah',      x:35,  y:110, r:48, level:'yellow' },
        { id:'z4', label:'Gariahat',    x:130, y:120, r:42, level:'red' },
        { id:'z5', label:'Dum Dum',     x:210, y:60,  r:38, level:'yellow' },
        { id:'z6', label:'Tollygunge',  x:90,  y:170, r:35, level:'yellow' },
      ],
      after: [
        { id:'z1', label:'Esplanade',   x:40,  y:30,  r:40, level:'yellow' },
        { id:'z2', label:'Salt Lake',   x:150, y:45,  r:32, level:'green' },
        { id:'z3', label:'Howrah',      x:35,  y:110, r:35, level:'yellow' },
        { id:'z4', label:'Gariahat',    x:130, y:120, r:30, level:'yellow' },
        { id:'z5', label:'Dum Dum',     x:210, y:60,  r:28, level:'green' },
        { id:'z6', label:'Tollygunge',  x:90,  y:170, r:27, level:'green' },
      ],
    },
  },

  Delhi: {
    state: 'Delhi (UT)', festival: 'Diwali', color: '#f43f5e',
    metrics: { before: { aqi: 140, noise: 72, waste: 220 }, during: { aqi: 312, noise: 98, waste: 560 }, after: { aqi: 210, noise: 80, waste: 385 } },
    svg: {
      water: <path d="M 145 0 Q 150 80 148 230" stroke="#1e40af" strokeWidth="5" fill="none" opacity="0.35" />,
      waterLabel: <text x="134" y="30" fill="#3b82f6" fontSize="5.5" opacity="0.6">Yamuna</text>,
      landmark: <polygon points="165,90 160,110 170,110" fill="#1e293b" stroke="#334155" strokeWidth="1" />,
      landmarkLabel: <text x="165" y="120" textAnchor="middle" fill="#475569" fontSize="5.5">Red Fort</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'Connaught Pl',x:80,  y:70,  r:34, level:'yellow' },
        { id:'z2', label:'Rohini',      x:60,  y:30,  r:28, level:'green' },
        { id:'z3', label:'Noida',       x:210, y:110, r:30, level:'yellow' },
        { id:'z4', label:'Dwarka',      x:40,  y:160, r:26, level:'green' },
        { id:'z5', label:'Shahdara',    x:185, y:55,  r:24, level:'yellow' },
        { id:'z6', label:'Lajpat Nagar',x:120, y:145, r:26, level:'green' },
        { id:'z7', label:'Gurugram',    x:60,  y:200, r:28, level:'green' },
      ],
      during: [
        { id:'z1', label:'Connaught Pl',x:80,  y:70,  r:52, level:'red' },
        { id:'z2', label:'Rohini',      x:60,  y:30,  r:45, level:'red' },
        { id:'z3', label:'Noida',       x:210, y:110, r:50, level:'red' },
        { id:'z4', label:'Dwarka',      x:40,  y:160, r:42, level:'red' },
        { id:'z5', label:'Shahdara',    x:185, y:55,  r:40, level:'red' },
        { id:'z6', label:'Lajpat Nagar',x:120, y:145, r:42, level:'red' },
        { id:'z7', label:'Gurugram',    x:60,  y:200, r:38, level:'yellow' },
      ],
      after: [
        { id:'z1', label:'Connaught Pl',x:80,  y:70,  r:42, level:'red' },
        { id:'z2', label:'Rohini',      x:60,  y:30,  r:35, level:'yellow' },
        { id:'z3', label:'Noida',       x:210, y:110, r:38, level:'yellow' },
        { id:'z4', label:'Dwarka',      x:40,  y:160, r:32, level:'yellow' },
        { id:'z5', label:'Shahdara',    x:185, y:55,  r:32, level:'red' },
        { id:'z6', label:'Lajpat Nagar',x:120, y:145, r:33, level:'yellow' },
        { id:'z7', label:'Gurugram',    x:60,  y:200, r:30, level:'green' },
      ],
    },
  },

  Mumbai: {
    state: 'Maharashtra', festival: 'Ganesh Chaturthi', color: '#f97316',
    metrics: { before: { aqi: 95, noise: 68, waste: 200 }, during: { aqi: 198, noise: 91, waste: 430 }, after: { aqi: 138, noise: 73, waste: 278 } },
    svg: {
      water: <path d="M 0 90 Q 40 85 290 80" stroke="#1e40af" strokeWidth="6" fill="none" opacity="0.4" />,
      waterLabel: <text x="210" y="72" fill="#3b82f6" fontSize="5.5" opacity="0.7">Arabian Sea</text>,
      landmark: <circle cx="120" cy="145" r="6" fill="#1e293b" stroke="#334155" strokeWidth="1" />,
      landmarkLabel: <text x="120" y="160" textAnchor="middle" fill="#475569" fontSize="5.5">Gateway</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'Andheri',     x:60,  y:40,  r:32, level:'green' },
        { id:'z2', label:'Bandra',      x:60,  y:110, r:28, level:'green' },
        { id:'z3', label:'Dadar',       x:100, y:140, r:30, level:'yellow' },
        { id:'z4', label:'Dharavi',     x:145, y:115, r:26, level:'yellow' },
        { id:'z5', label:'Colaba',      x:120, y:175, r:24, level:'green' },
        { id:'z6', label:'Thane',       x:210, y:50,  r:28, level:'green' },
        { id:'z7', label:'Navi Mumbai', x:220, y:140, r:26, level:'green' },
      ],
      during: [
        { id:'z1', label:'Andheri',     x:60,  y:40,  r:50, level:'red' },
        { id:'z2', label:'Bandra',      x:60,  y:110, r:46, level:'red' },
        { id:'z3', label:'Dadar',       x:100, y:140, r:50, level:'red' },
        { id:'z4', label:'Dharavi',     x:145, y:115, r:44, level:'red' },
        { id:'z5', label:'Colaba',      x:120, y:175, r:40, level:'yellow' },
        { id:'z6', label:'Thane',       x:210, y:50,  r:42, level:'yellow' },
        { id:'z7', label:'Navi Mumbai', x:220, y:140, r:36, level:'green' },
      ],
      after: [
        { id:'z1', label:'Andheri',     x:60,  y:40,  r:38, level:'yellow' },
        { id:'z2', label:'Bandra',      x:60,  y:110, r:34, level:'yellow' },
        { id:'z3', label:'Dadar',       x:100, y:140, r:38, level:'yellow' },
        { id:'z4', label:'Dharavi',     x:145, y:115, r:34, level:'yellow' },
        { id:'z5', label:'Colaba',      x:120, y:175, r:30, level:'green' },
        { id:'z6', label:'Thane',       x:210, y:50,  r:32, level:'green' },
        { id:'z7', label:'Navi Mumbai', x:220, y:140, r:28, level:'green' },
      ],
    },
  },

  Hyderabad: {
    state: 'Telangana', festival: 'Bathukamma', color: '#eab308',
    metrics: { before: { aqi: 90, noise: 60, waste: 165 }, during: { aqi: 155, noise: 78, waste: 295 }, after: { aqi: 115, noise: 67, waste: 195 } },
    svg: {
      water: <ellipse cx="140" cy="145" rx="50" ry="32" fill="rgba(30,64,175,0.2)" stroke="#1e40af" strokeWidth="1.5" />,
      waterLabel: <text x="140" y="150" textAnchor="middle" fill="#3b82f6" fontSize="5.5" opacity="0.7">Hussain Sagar</text>,
      landmark: <rect x="128" y="55" width="10" height="22" rx="2" fill="#1e293b" stroke="#334155" strokeWidth="1" />,
      landmarkLabel: <text x="133" y="86" textAnchor="middle" fill="#475569" fontSize="5">Charminar</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'Banjara Hills',x:60, y:80,  r:32, level:'green' },
        { id:'z2', label:'Hitech City', x:35,  y:160, r:28, level:'green' },
        { id:'z3', label:'Secunderabad',x:190, y:55,  r:30, level:'yellow' },
        { id:'z4', label:'LB Nagar',    x:210, y:155, r:26, level:'green' },
        { id:'z5', label:'Kompally',    x:145, y:30,  r:24, level:'green' },
        { id:'z6', label:'Charminar',   x:133, y:75,  r:22, level:'yellow' },
      ],
      during: [
        { id:'z1', label:'Banjara Hills',x:60, y:80,  r:48, level:'yellow' },
        { id:'z2', label:'Hitech City', x:35,  y:160, r:44, level:'red' },
        { id:'z3', label:'Secunderabad',x:190, y:55,  r:48, level:'red' },
        { id:'z4', label:'LB Nagar',    x:210, y:155, r:40, level:'yellow' },
        { id:'z5', label:'Kompally',    x:145, y:30,  r:38, level:'yellow' },
        { id:'z6', label:'Charminar',   x:133, y:75,  r:36, level:'red' },
      ],
      after: [
        { id:'z1', label:'Banjara Hills',x:60, y:80,  r:36, level:'green' },
        { id:'z2', label:'Hitech City', x:35,  y:160, r:32, level:'yellow' },
        { id:'z3', label:'Secunderabad',x:190, y:55,  r:36, level:'yellow' },
        { id:'z4', label:'LB Nagar',    x:210, y:155, r:30, level:'green' },
        { id:'z5', label:'Kompally',    x:145, y:30,  r:28, level:'green' },
        { id:'z6', label:'Charminar',   x:133, y:75,  r:28, level:'yellow' },
      ],
    },
  },

  Chennai: {
    state: 'Tamil Nadu', festival: 'Pongal', color: '#06b6d4',
    metrics: { before: { aqi: 78, noise: 58, waste: 145 }, during: { aqi: 142, noise: 76, waste: 275 }, after: { aqi: 100, noise: 63, waste: 180 } },
    svg: {
      water: <path d="M 290 0 Q 285 115 287 230" stroke="#1e40af" strokeWidth="7" fill="none" opacity="0.4" />,
      waterLabel: <text x="275" y="40" fill="#3b82f6" fontSize="5.5" opacity="0.7">Bay of Bengal</text>,
      landmark: <rect x="130" y="75" width="16" height="16" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />,
      landmarkLabel: <text x="138" y="100" textAnchor="middle" fill="#475569" fontSize="5.5">Marina</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'Anna Nagar',  x:60,  y:50,  r:30, level:'green' },
        { id:'z2', label:'T. Nagar',    x:95,  y:120, r:28, level:'green' },
        { id:'z3', label:'Adyar',       x:130, y:175, r:26, level:'green' },
        { id:'z4', label:'Tambaram',    x:170, y:195, r:24, level:'green' },
        { id:'z5', label:'Ambattur',    x:45,  y:150, r:26, level:'yellow' },
        { id:'z6', label:'Perambur',    x:160, y:55,  r:24, level:'green' },
      ],
      during: [
        { id:'z1', label:'Anna Nagar',  x:60,  y:50,  r:46, level:'yellow' },
        { id:'z2', label:'T. Nagar',    x:95,  y:120, r:46, level:'red' },
        { id:'z3', label:'Adyar',       x:130, y:175, r:42, level:'yellow' },
        { id:'z4', label:'Tambaram',    x:170, y:195, r:38, level:'yellow' },
        { id:'z5', label:'Ambattur',    x:45,  y:150, r:42, level:'red' },
        { id:'z6', label:'Perambur',    x:160, y:55,  r:40, level:'red' },
      ],
      after: [
        { id:'z1', label:'Anna Nagar',  x:60,  y:50,  r:34, level:'green' },
        { id:'z2', label:'T. Nagar',    x:95,  y:120, r:34, level:'yellow' },
        { id:'z3', label:'Adyar',       x:130, y:175, r:30, level:'green' },
        { id:'z4', label:'Tambaram',    x:170, y:195, r:28, level:'green' },
        { id:'z5', label:'Ambattur',    x:45,  y:150, r:32, level:'yellow' },
        { id:'z6', label:'Perambur',    x:160, y:55,  r:30, level:'yellow' },
      ],
    },
  },

  Bengaluru: {
    state: 'Karnataka', festival: 'Dasara', color: '#8b5cf6',
    metrics: { before: { aqi: 68, noise: 55, waste: 132 }, during: { aqi: 125, noise: 71, waste: 240 }, after: { aqi: 88, noise: 60, waste: 160 } },
    svg: {
      water: <ellipse cx="80" cy="155" rx="35" ry="20" fill="rgba(30,64,175,0.18)" stroke="#1e40af" strokeWidth="1.5" />,
      waterLabel: <text x="80" y="159" textAnchor="middle" fill="#3b82f6" fontSize="5" opacity="0.7">Ulsoor Lake</text>,
      landmark: <polygon points="155,65 150,85 160,85" fill="#1e293b" stroke="#334155" strokeWidth="1" />,
      landmarkLabel: <text x="155" y="94" textAnchor="middle" fill="#475569" fontSize="5.5">Lalbagh</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'Whitefield',  x:220, y:80,  r:30, level:'green' },
        { id:'z2', label:'Koramangala', x:155, y:145, r:28, level:'green' },
        { id:'z3', label:'Hebbal',      x:110, y:35,  r:26, level:'green' },
        { id:'z4', label:'Electronic City',x:195,y:185,r:26,level:'green' },
        { id:'z5', label:'Rajajinagar', x:60,  y:90,  r:24, level:'yellow' },
        { id:'z6', label:'Jayanagar',   x:118, y:178, r:24, level:'green' },
      ],
      during: [
        { id:'z1', label:'Whitefield',  x:220, y:80,  r:46, level:'yellow' },
        { id:'z2', label:'Koramangala', x:155, y:145, r:46, level:'red' },
        { id:'z3', label:'Hebbal',      x:110, y:35,  r:42, level:'yellow' },
        { id:'z4', label:'Electronic City',x:195,y:185,r:40,level:'yellow' },
        { id:'z5', label:'Rajajinagar', x:60,  y:90,  r:42, level:'red' },
        { id:'z6', label:'Jayanagar',   x:118, y:178, r:40, level:'yellow' },
      ],
      after: [
        { id:'z1', label:'Whitefield',  x:220, y:80,  r:32, level:'green' },
        { id:'z2', label:'Koramangala', x:155, y:145, r:34, level:'yellow' },
        { id:'z3', label:'Hebbal',      x:110, y:35,  r:30, level:'green' },
        { id:'z4', label:'Electronic City',x:195,y:185,r:30,level:'green' },
        { id:'z5', label:'Rajajinagar', x:60,  y:90,  r:32, level:'yellow' },
        { id:'z6', label:'Jayanagar',   x:118, y:178, r:30, level:'green' },
      ],
    },
  },

  Jaipur: {
    state: 'Rajasthan', festival: 'Navratri', color: '#ec4899',
    metrics: { before: { aqi: 110, noise: 68, waste: 195 }, during: { aqi: 210, noise: 88, waste: 380 }, after: { aqi: 155, noise: 74, waste: 250 } },
    svg: {
      water: <ellipse cx="190" cy="60" rx="40" ry="22" fill="rgba(30,64,175,0.15)" stroke="#1e40af" strokeWidth="1.5" />,
      waterLabel: <text x="190" y="64" textAnchor="middle" fill="#3b82f6" fontSize="5" opacity="0.6">Man Sagar</text>,
      landmark: <rect x="120" y="100" width="22" height="18" rx="2" fill="#1e293b" stroke="#ec4899" strokeWidth="1" opacity="0.6" />,
      landmarkLabel: <text x="131" y="128" textAnchor="middle" fill="#f472b6" fontSize="5.5">Hawa Mahal</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'Walled City',  x:120, y:115, r:32, level:'yellow' },
        { id:'z2', label:'Malviya Nagar',x:105, y:185, r:28, level:'green' },
        { id:'z3', label:'Vaishali',     x:55,  y:90,  r:26, level:'green' },
        { id:'z4', label:'Jagatpura',    x:205, y:175, r:24, level:'green' },
        { id:'z5', label:'Sodala',       x:50,  y:155, r:24, level:'green' },
        { id:'z6', label:'Sanganer',     x:160, y:200, r:24, level:'yellow' },
      ],
      during: [
        { id:'z1', label:'Walled City',  x:120, y:115, r:52, level:'red' },
        { id:'z2', label:'Malviya Nagar',x:105, y:185, r:46, level:'red' },
        { id:'z3', label:'Vaishali',     x:55,  y:90,  r:42, level:'yellow' },
        { id:'z4', label:'Jagatpura',    x:205, y:175, r:40, level:'yellow' },
        { id:'z5', label:'Sodala',       x:50,  y:155, r:42, level:'red' },
        { id:'z6', label:'Sanganer',     x:160, y:200, r:40, level:'red' },
      ],
      after: [
        { id:'z1', label:'Walled City',  x:120, y:115, r:40, level:'yellow' },
        { id:'z2', label:'Malviya Nagar',x:105, y:185, r:34, level:'yellow' },
        { id:'z3', label:'Vaishali',     x:55,  y:90,  r:32, level:'green' },
        { id:'z4', label:'Jagatpura',    x:205, y:175, r:30, level:'green' },
        { id:'z5', label:'Sodala',       x:50,  y:155, r:32, level:'yellow' },
        { id:'z6', label:'Sanganer',     x:160, y:200, r:32, level:'yellow' },
      ],
    },
  },

  Patna: {
    state: 'Bihar', festival: 'Chhath Puja', color: '#ef4444',
    metrics: { before: { aqi: 155, noise: 74, waste: 255 }, during: { aqi: 285, noise: 95, waste: 510 }, after: { aqi: 218, noise: 82, waste: 340 } },
    svg: {
      water: <path d="M 0 45 Q 150 38 300 44" stroke="#1e40af" strokeWidth="9" fill="none" opacity="0.45" />,
      waterLabel: <text x="130" y="32" fill="#3b82f6" fontSize="6" opacity="0.7">River Ganga</text>,
      landmark: <rect x="130" y="90" width="14" height="14" rx="2" fill="#1e293b" stroke="#334155" strokeWidth="1" />,
      landmarkLabel: <text x="137" y="114" textAnchor="middle" fill="#475569" fontSize="5.5">Golghar</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'Gandhi Maidan',x:130,y:120, r:32, level:'yellow' },
        { id:'z2', label:'Rajendra Nagar',x:55, y:145, r:28, level:'green' },
        { id:'z3', label:'Patna Sahib',  x:220, y:110, r:26, level:'yellow' },
        { id:'z4', label:'Kankarbagh',   x:175, y:170, r:26, level:'yellow' },
        { id:'z5', label:'Boring Road',  x:80,  y:185, r:24, level:'green' },
        { id:'z6', label:'Khagaul',      x:40,  y:195, r:22, level:'green' },
      ],
      during: [
        { id:'z1', label:'Gandhi Maidan',x:130,y:120, r:52, level:'red' },
        { id:'z2', label:'Rajendra Nagar',x:55, y:145, r:46, level:'red' },
        { id:'z3', label:'Patna Sahib',  x:220, y:110, r:48, level:'red' },
        { id:'z4', label:'Kankarbagh',   x:175, y:170, r:44, level:'red' },
        { id:'z5', label:'Boring Road',  x:80,  y:185, r:42, level:'red' },
        { id:'z6', label:'Khagaul',      x:40,  y:195, r:40, level:'yellow' },
      ],
      after: [
        { id:'z1', label:'Gandhi Maidan',x:130,y:120, r:42, level:'red' },
        { id:'z2', label:'Rajendra Nagar',x:55, y:145, r:36, level:'yellow' },
        { id:'z3', label:'Patna Sahib',  x:220, y:110, r:38, level:'red' },
        { id:'z4', label:'Kankarbagh',   x:175, y:170, r:36, level:'yellow' },
        { id:'z5', label:'Boring Road',  x:80,  y:185, r:34, level:'yellow' },
        { id:'z6', label:'Khagaul',      x:40,  y:195, r:32, level:'yellow' },
      ],
    },
  },

  Mysuru: {
    state: 'Karnataka', festival: 'Dasara', color: '#7c3aed',
    metrics: { before: { aqi: 45, noise: 42, waste: 98 }, during: { aqi: 98, noise: 65, waste: 185 }, after: { aqi: 62, noise: 50, waste: 118 } },
    svg: {
      water: <ellipse cx="155" cy="155" rx="38" ry="24" fill="rgba(30,64,175,0.18)" stroke="#1e40af" strokeWidth="1.5" />,
      waterLabel: <text x="155" y="159" textAnchor="middle" fill="#3b82f6" fontSize="5" opacity="0.7">Karanji Lake</text>,
      landmark: <rect x="110" y="65" width="24" height="20" rx="3" fill="#1e293b" stroke="#7c3aed" strokeWidth="1" opacity="0.7" />,
      landmarkLabel: <text x="122" y="94" textAnchor="middle" fill="#a78bfa" fontSize="5.5">Mysore Palace</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'City Centre',  x:122, y:80,  r:28, level:'green' },
        { id:'z2', label:'Vijayanagar',  x:50,  y:120, r:26, level:'green' },
        { id:'z3', label:'Hebbal',       x:195, y:85,  r:24, level:'green' },
        { id:'z4', label:'Kuvempunagar', x:80,  y:185, r:22, level:'green' },
        { id:'z5', label:'Nazarbad',     x:185, y:165, r:22, level:'green' },
      ],
      during: [
        { id:'z1', label:'City Centre',  x:122, y:80,  r:48, level:'red' },
        { id:'z2', label:'Vijayanagar',  x:50,  y:120, r:40, level:'yellow' },
        { id:'z3', label:'Hebbal',       x:195, y:85,  r:38, level:'yellow' },
        { id:'z4', label:'Kuvempunagar', x:80,  y:185, r:36, level:'yellow' },
        { id:'z5', label:'Nazarbad',     x:185, y:165, r:36, level:'yellow' },
      ],
      after: [
        { id:'z1', label:'City Centre',  x:122, y:80,  r:32, level:'yellow' },
        { id:'z2', label:'Vijayanagar',  x:50,  y:120, r:28, level:'green' },
        { id:'z3', label:'Hebbal',       x:195, y:85,  r:26, level:'green' },
        { id:'z4', label:'Kuvempunagar', x:80,  y:185, r:24, level:'green' },
        { id:'z5', label:'Nazarbad',     x:185, y:165, r:24, level:'green' },
      ],
    },
  },

  Amritsar: {
    state: 'Punjab', festival: 'Baisakhi', color: '#fb923c',
    metrics: { before: { aqi: 100, noise: 62, waste: 172 }, during: { aqi: 188, noise: 82, waste: 340 }, after: { aqi: 138, noise: 70, waste: 215 } },
    svg: {
      water: <rect x="105" y="70" width="60" height="55" rx="50%" fill="rgba(30,64,175,0.2)" stroke="#1e40af" strokeWidth="1.5" />,
      waterLabel: <text x="135" y="103" textAnchor="middle" fill="#3b82f6" fontSize="5" opacity="0.7">Sarovar</text>,
      landmark: <polygon points="135,72 130,92 140,92" fill="#fb923c" stroke="#fdba74" strokeWidth="1" opacity="0.6" />,
      landmarkLabel: <text x="135" y="100" textAnchor="middle" fill="#fdba74" fontSize="5">Golden Temple</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'Old City',     x:130, y:100, r:32, level:'yellow' },
        { id:'z2', label:'Ranjit Ave',   x:55,  y:80,  r:26, level:'green' },
        { id:'z3', label:'Majitha Rd',   x:210, y:65,  r:24, level:'green' },
        { id:'z4', label:'GT Road',      x:175, y:175, r:24, level:'green' },
        { id:'z5', label:'Civil Lines',  x:60,  y:165, r:24, level:'green' },
      ],
      during: [
        { id:'z1', label:'Old City',     x:130, y:100, r:52, level:'red' },
        { id:'z2', label:'Ranjit Ave',   x:55,  y:80,  r:44, level:'red' },
        { id:'z3', label:'Majitha Rd',   x:210, y:65,  r:40, level:'yellow' },
        { id:'z4', label:'GT Road',      x:175, y:175, r:40, level:'yellow' },
        { id:'z5', label:'Civil Lines',  x:60,  y:165, r:42, level:'red' },
      ],
      after: [
        { id:'z1', label:'Old City',     x:130, y:100, r:38, level:'yellow' },
        { id:'z2', label:'Ranjit Ave',   x:55,  y:80,  r:32, level:'green' },
        { id:'z3', label:'Majitha Rd',   x:210, y:65,  r:28, level:'green' },
        { id:'z4', label:'GT Road',      x:175, y:175, r:28, level:'green' },
        { id:'z5', label:'Civil Lines',  x:60,  y:165, r:32, level:'yellow' },
      ],
    },
  },

  Guwahati: {
    state: 'Assam', festival: 'Bihu', color: '#fbbf24',
    metrics: { before: { aqi: 78, noise: 55, waste: 142 }, during: { aqi: 155, noise: 75, waste: 282 }, after: { aqi: 105, noise: 62, waste: 185 } },
    svg: {
      water: <path d="M 0 75 Q 150 65 300 70" stroke="#1e40af" strokeWidth="10" fill="none" opacity="0.4" />,
      waterLabel: <text x="130" y="56" fill="#3b82f6" fontSize="6" opacity="0.7">River Brahmaputra</text>,
      landmark: <polygon points="140,95 136,115 144,115" fill="#1e293b" stroke="#334155" strokeWidth="1" />,
      landmarkLabel: <text x="140" y="124" textAnchor="middle" fill="#475569" fontSize="5">Kamakhya</text>,
    },
    zones: {
      before: [
        { id:'z1', label:'Fancy Bazar',  x:115, y:115, r:28, level:'yellow' },
        { id:'z2', label:'Dispur',       x:60,  y:160, r:26, level:'green' },
        { id:'z3', label:'Jalukbari',    x:35,  y:105, r:24, level:'green' },
        { id:'z4', label:'Khanapara',    x:195, y:145, r:24, level:'green' },
        { id:'z5', label:'Narengi',      x:240, y:95,  r:22, level:'green' },
      ],
      during: [
        { id:'z1', label:'Fancy Bazar',  x:115, y:115, r:46, level:'red' },
        { id:'z2', label:'Dispur',       x:60,  y:160, r:44, level:'yellow' },
        { id:'z3', label:'Jalukbari',    x:35,  y:105, r:40, level:'red' },
        { id:'z4', label:'Khanapara',    x:195, y:145, r:38, level:'yellow' },
        { id:'z5', label:'Narengi',      x:240, y:95,  r:36, level:'green' },
      ],
      after: [
        { id:'z1', label:'Fancy Bazar',  x:115, y:115, r:34, level:'yellow' },
        { id:'z2', label:'Dispur',       x:60,  y:160, r:30, level:'green' },
        { id:'z3', label:'Jalukbari',    x:35,  y:105, r:28, level:'yellow' },
        { id:'z4', label:'Khanapara',    x:195, y:145, r:28, level:'green' },
        { id:'z5', label:'Narengi',      x:240, y:95,  r:26, level:'green' },
      ],
    },
  },
};

const cityList = Object.keys(cityMaps);
const REGION_GROUPS = {
  '🌄 North':     ['Delhi', 'Jaipur', 'Amritsar', 'Patna'],
  '🌅 East':      ['Kolkata', 'Guwahati'],
  '🌊 South':     ['Hyderabad', 'Chennai', 'Bengaluru', 'Mysuru'],
  '🌇 West':      ['Mumbai'],
};

// ── Sub-components ─────────────────────────────────────────────────────────────
function MetricPill({ icon: Icon, label, value, good, bad }) {
  const color = value <= good ? '#10b981' : value <= bad ? '#f59e0b' : '#f43f5e';
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: `${color}12`, border: `1px solid ${color}30` }}>
      <Icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color }} />
      <span className="text-xs text-slate-400">{label}</span>
      <span className="text-sm font-black ml-auto" style={{ color }}>{value}</span>
    </div>
  );
}

function CityDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const cd = cityMaps[value];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border transition-all hover:scale-[1.02]"
        style={{ background: `${cd.color}12`, borderColor: `${cd.color}40` }}
      >
        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-black text-white"
          style={{ background: `${cd.color}28`, border: `1.5px solid ${cd.color}` }}>
          {value[0]}
        </div>
        <div className="text-left">
          <div className="text-sm font-bold text-white leading-tight">{value}</div>
          <div className="text-[10px] text-slate-500 leading-tight">{cd.state}</div>
        </div>
        <ChevronDown className="w-4 h-4 text-slate-500 ml-1 transition-transform" style={{ transform: open ? 'rotate(180deg)' : 'none' }} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute top-full mt-2 left-0 z-50 rounded-2xl shadow-2xl overflow-hidden min-w-[220px]"
            style={{ background: '#0a1628', border: '1px solid rgba(100,116,139,0.25)' }}
          >
            <div className="p-2 max-h-72 overflow-y-auto custom-scrollbar">
              {Object.entries(REGION_GROUPS).map(([region, cities]) => (
                <div key={region}>
                  <div className="px-3 py-1.5 text-[10px] font-bold text-slate-600 uppercase tracking-widest">{region}</div>
                  {cities.map(city => {
                    const c = cityMaps[city];
                    const isActive = city === value;
                    return (
                      <button
                        key={city}
                        onClick={() => { onChange(city); setOpen(false); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all"
                        style={{
                          background: isActive ? `${c.color}18` : 'transparent',
                          border: isActive ? `1px solid ${c.color}40` : '1px solid transparent',
                        }}
                      >
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                          style={{ background: `${c.color}28`, border: `1.5px solid ${c.color}` }}>
                          {city[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-white truncate">{city}</div>
                          <div className="text-[10px] text-slate-600 truncate">{c.state} · {c.festival}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function EnvHeatmap() {
  const [selectedCity, setSelectedCity] = useState('Kolkata');
  const [phase, setPhase]               = useState('before');

  const city    = cityMaps[selectedCity];
  const zones   = city.zones[phase];
  const metrics = city.metrics[phase];

  const phaseConfig = {
    before: { icon: '⬤', label: 'Pre-Festival',  color: '#10b981', accent: 'emerald' },
    during: { icon: '🎆', label: 'Peak Festival', color: '#f43f5e', accent: 'rose' },
    after:  { icon: '↺', label: 'Recovery',       color: '#f59e0b', accent: 'amber' },
  };
  const pc = phaseConfig[phase];

  return (
    <section id="heatmap" className="py-24 px-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-700/40 to-transparent" />
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${city.color}06, transparent)` }} />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity:0, y:24 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} className="text-center mb-12">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 mb-4">
            <MapPin className="w-3 h-3" /> Feature 06
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-white mt-2 mb-3">
            Environmental <span className="gradient-text">Heatmap</span>
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-base">
            Explore pollution hotspots across <span className="text-white font-semibold">11 Indian cities</span> — before, during, and after peak festival conditions.
          </p>
        </motion.div>

        {/* Controls row */}
        <motion.div
          initial={{ opacity:0, y:16 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6"
        >
          {/* City selector */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">City</span>
            <CityDropdown value={selectedCity} onChange={city => { setSelectedCity(city); }} />
          </div>

          {/* Phase tabs */}
          <div className="flex items-center gap-1 p-1 rounded-2xl" style={{ background: 'rgba(15,28,46,0.9)', border: '1px solid rgba(100,116,139,0.2)' }}>
            {['before', 'during', 'after'].map(p => {
              const cfg = phaseConfig[p];
              const isActive = phase === p;
              return (
                <motion.button
                  key={p}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setPhase(p)}
                  className="px-4 py-2 rounded-xl text-sm font-bold transition-all duration-250"
                  style={isActive
                    ? { background: `${cfg.color}20`, color: cfg.color, border: `1px solid ${cfg.color}40`, boxShadow: `0 0 12px ${cfg.color}20` }
                    : { color: '#64748b', border: '1px solid transparent' }
                  }
                >
                  {cfg.icon} {cfg.label}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Main card */}
        <motion.div
          initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
          className="glass-card p-6"
        >
          {/* Card header */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-white text-sm"
                style={{ background: `${city.color}25`, border: `2px solid ${city.color}` }}>
                {selectedCity[0]}
              </div>
              <div>
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  {selectedCity} <span className="text-xs font-medium text-slate-500">— {city.state}</span>
                </div>
                <div className="text-xs text-slate-500">{phaseLabels[phase]}</div>
              </div>
            </div>
            {/* Legend */}
            <div className="flex gap-3">
              {Object.entries(zoneColors).map(([level, c]) => (
                <div key={level} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: c.stroke }} />
                  <span className="text-xs text-slate-500">{c.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SVG Heatmap */}
          <div className="relative w-full overflow-hidden rounded-2xl border" style={{ borderColor: 'rgba(100,116,139,0.15)', background: '#080f1c' }}>
            <AnimatePresence mode="wait">
              <motion.svg
                key={`${selectedCity}-${phase}`}
                viewBox="0 0 300 230"
                className="w-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                {/* BG */}
                <rect width="300" height="230" fill="#080f1c" />
                {/* Street grid */}
                {[40,80,120,160,200,240].map(x => (
                  <line key={`v${x}`} x1={x} y1={0} x2={x} y2={230} stroke="#0f1e30" strokeWidth="1" />
                ))}
                {[40,80,120,160,200].map(y => (
                  <line key={`h${y}`} x1={0} y1={y} x2={300} y2={y} stroke="#0f1e30" strokeWidth="1" />
                ))}

                {/* City-specific water & landmark */}
                {city.svg.water}
                {city.svg.waterLabel}
                {city.svg.landmark}
                {city.svg.landmarkLabel}

                {/* Heatmap gradient blobs behind zones */}
                <defs>
                  <radialGradient id="hotspot-red" cx="50%" cy="50%" r="50%">
                    <stop offset="0%"   stopColor="#f43f5e" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="hotspot-yellow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%"   stopColor="#f59e0b" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Zone circles */}
                {zones.map((z) => {
                  const c = zoneColors[z.level];
                  return (
                    <g key={z.id}>
                      {/* Diffuse glow blob */}
                      <motion.circle
                        cx={z.x} cy={z.y} r={z.r * 1.8}
                        fill={z.level === 'red' ? 'url(#hotspot-red)' : z.level === 'yellow' ? 'url(#hotspot-yellow)' : 'none'}
                        initial={{ r: 0 }}
                        animate={{ r: z.r * 1.8 }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                      />
                      {/* Main zone */}
                      <motion.circle
                        cx={z.x} cy={z.y} r={z.r}
                        fill={c.fill}
                        stroke={c.stroke}
                        strokeWidth="1.5"
                        initial={{ r: 0, opacity: 0 }}
                        animate={{ r: z.r, opacity: 1 }}
                        transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
                        className="zone-animate"
                      />
                      {/* Pulsing ring */}
                      <motion.circle
                        cx={z.x} cy={z.y}
                        fill="none"
                        stroke={c.stroke}
                        strokeWidth="1"
                        animate={{ r: [z.r + 4, z.r + 14, z.r + 4], opacity: [0.35, 0, 0.35] }}
                        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                      />
                      {/* Label */}
                      <text x={z.x} y={z.y + 3} textAnchor="middle" fill="white" fontSize="6.5" fontWeight="700" opacity="0.9">
                        {z.label}
                      </text>
                    </g>
                  );
                })}

                {/* City name watermark */}
                <text x="150" y="220" textAnchor="middle" fill="#1e293b" fontSize="9" fontWeight="800" letterSpacing="2">
                  {selectedCity.toUpperCase()}
                </text>
              </motion.svg>
            </AnimatePresence>
          </div>

          {/* Metrics row */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            <MetricPill icon={Wind}   label="AQI"   value={metrics.aqi}   good={100} bad={200} />
            <MetricPill icon={Volume2} label="Noise dB" value={metrics.noise} good={65} bad={85} />
            <MetricPill icon={Trash2} label="Waste T"  value={metrics.waste} good={200} bad={400} />
          </div>

          {/* Zone summary */}
          <div className="grid grid-cols-3 gap-3 mt-3">
            {Object.entries(zoneColors).map(([level, c]) => {
              const count = zones.filter(z => z.level === level).length;
              return (
                <motion.div
                  key={level}
                  layout
                  className="text-center p-3 rounded-xl"
                  style={{ background: `${c.stroke}10`, border: `1px solid ${c.stroke}25` }}
                >
                  <div className="text-2xl font-black" style={{ color: c.stroke }}>{count}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{c.label} zones</div>
                </motion.div>
              );
            })}
          </div>

          {/* Festival badge */}
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="text-[10px] text-slate-600">Primary Festival:</span>
            <span
              className="text-xs font-bold px-3 py-1 rounded-full"
              style={{ background: `${city.color}18`, color: city.color, border: `1px solid ${city.color}35` }}
            >
              {city.festival}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
