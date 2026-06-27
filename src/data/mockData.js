// ─── Helper ───────────────────────────────────────────────────────────────────
function trend(peak) {
  const b = Math.round(peak * 0.27);
  return [b, Math.round(b*1.5), Math.round(peak*0.6), peak,
          Math.round(peak*0.93), Math.round(peak*0.76), Math.round(peak*0.57), Math.round(b*1.1)];
}

// ─── Timeline Data ────────────────────────────────────────────────────────────
export const timelineData = {
  "-7": { aqi: 72,  noise: 54, waste: 120, carbon: 30, recovery: 95 },
  "-6": { aqi: 80,  noise: 58, waste: 135, carbon: 33, recovery: 93 },
  "-5": { aqi: 88,  noise: 63, waste: 160, carbon: 37, recovery: 91 },
  "-4": { aqi: 105, noise: 68, waste: 195, carbon: 44, recovery: 87 },
  "-3": { aqi: 130, noise: 74, waste: 240, carbon: 52, recovery: 82 },
  "-2": { aqi: 158, noise: 80, waste: 290, carbon: 61, recovery: 76 },
  "-1": { aqi: 185, noise: 87, waste: 360, carbon: 72, recovery: 68 },
  "0":  { aqi: 247, noise: 96, waste: 480, carbon: 88, recovery: 42 },
  "1":  { aqi: 220, noise: 91, waste: 420, carbon: 80, recovery: 50 },
  "2":  { aqi: 195, noise: 83, waste: 370, carbon: 71, recovery: 58 },
  "3":  { aqi: 165, noise: 76, waste: 310, carbon: 60, recovery: 66 },
  "4":  { aqi: 138, noise: 69, waste: 255, carbon: 50, recovery: 74 },
  "5":  { aqi: 110, noise: 62, waste: 195, carbon: 40, recovery: 81 },
  "6":  { aqi: 88,  noise: 57, waste: 150, carbon: 32, recovery: 88 },
  "7":  { aqi: 74,  noise: 53, waste: 125, carbon: 28, recovery: 94 },
};

// ─── All Indian States/UTs & Cities ───────────────────────────────────────────
export const cityData = {
  // ── Andhra Pradesh ─────────────────────────────────────────────────────────
  Visakhapatnam: {
    state: "Andhra Pradesh", region: "South",
    color: "#0ea5e9",
    festivals: ["Ugadi", "Makar Sankranti", "Diwali", "Dasara"],
    aqi: 138, noise: 72, waste: 252, carbon: 55, recovery: 76,
    trend: trend(138),
  },
  Vijayawada: {
    state: "Andhra Pradesh", region: "South",
    color: "#38bdf8",
    festivals: ["Makar Sankranti", "Ugadi", "Diwali"],
    aqi: 148, noise: 74, waste: 270, carbon: 58, recovery: 73,
    trend: trend(148),
  },
  Tirupati: {
    state: "Andhra Pradesh", region: "South",
    color: "#7dd3fc",
    festivals: ["Brahmotsavam", "Ugadi", "Diwali"],
    aqi: 112, noise: 67, waste: 205, carbon: 46, recovery: 84,
    trend: trend(112),
  },

  // ── Arunachal Pradesh ──────────────────────────────────────────────────────
  Itanagar: {
    state: "Arunachal Pradesh", region: "Northeast",
    color: "#fde68a",
    festivals: ["Losar", "Mopin", "Solung", "Dree"],
    aqi: 72, noise: 50, waste: 128, carbon: 28, recovery: 93,
    trend: trend(72),
  },

  // ── Assam ──────────────────────────────────────────────────────────────────
  Guwahati: {
    state: "Assam", region: "Northeast",
    color: "#fbbf24",
    festivals: ["Bihu", "Durga Puja", "Diwali", "Eid ul-Fitr"],
    aqi: 155, noise: 75, waste: 282, carbon: 58, recovery: 72,
    trend: trend(155),
  },
  Silchar: {
    state: "Assam", region: "Northeast",
    color: "#fcd34d",
    festivals: ["Bihu", "Durga Puja", "Diwali"],
    aqi: 128, noise: 68, waste: 232, carbon: 50, recovery: 79,
    trend: trend(128),
  },

  // ── Bihar ──────────────────────────────────────────────────────────────────
  Patna: {
    state: "Bihar", region: "East",
    color: "#f43f5e",
    festivals: ["Chhath Puja", "Diwali", "Holi", "Dussehra"],
    aqi: 285, noise: 95, waste: 510, carbon: 88, recovery: 29,
    trend: trend(285),
  },
  Gaya: {
    state: "Bihar", region: "East",
    color: "#fb7185",
    festivals: ["Chhath Puja", "Pitru Paksha", "Diwali"],
    aqi: 265, noise: 91, waste: 478, carbon: 84, recovery: 33,
    trend: trend(265),
  },
  Muzaffarpur: {
    state: "Bihar", region: "East",
    color: "#fda4af",
    festivals: ["Chhath Puja", "Diwali", "Holi"],
    aqi: 270, noise: 92, waste: 488, carbon: 86, recovery: 31,
    trend: trend(270),
  },

  // ── Chhattisgarh ───────────────────────────────────────────────────────────
  Raipur: {
    state: "Chhattisgarh", region: "Central",
    color: "#c084fc",
    festivals: ["Bastar Dussehra", "Diwali", "Holi", "Navratri"],
    aqi: 185, noise: 82, waste: 338, carbon: 68, recovery: 58,
    trend: trend(185),
  },
  Bilaspur: {
    state: "Chhattisgarh", region: "Central",
    color: "#d8b4fe",
    festivals: ["Diwali", "Holi", "Navratri"],
    aqi: 168, noise: 78, waste: 308, carbon: 63, recovery: 63,
    trend: trend(168),
  },

  // ── Goa ────────────────────────────────────────────────────────────────────
  Panaji: {
    state: "Goa", region: "West",
    color: "#2dd4bf",
    festivals: ["Carnival", "Ganesh Chaturthi", "Christmas", "Shigmo"],
    aqi: 78, noise: 58, waste: 142, carbon: 30, recovery: 92,
    trend: trend(78),
  },

  // ── Gujarat ────────────────────────────────────────────────────────────────
  Ahmedabad: {
    state: "Gujarat", region: "West",
    color: "#14b8a6",
    festivals: ["Navratri", "Uttarayan", "Diwali", "Holi"],
    aqi: 168, noise: 80, waste: 310, carbon: 63, recovery: 65,
    trend: trend(168),
  },
  Surat: {
    state: "Gujarat", region: "West",
    color: "#2dd4bf",
    festivals: ["Navratri", "Uttarayan", "Diwali"],
    aqi: 148, noise: 74, waste: 272, carbon: 58, recovery: 70,
    trend: trend(148),
  },
  Vadodara: {
    state: "Gujarat", region: "West",
    color: "#5eead4",
    festivals: ["Navratri", "Uttarayan", "Diwali", "Ganesh Chaturthi"],
    aqi: 155, noise: 76, waste: 282, carbon: 60, recovery: 68,
    trend: trend(155),
  },
  Rajkot: {
    state: "Gujarat", region: "West",
    color: "#99f6e4",
    festivals: ["Navratri", "Uttarayan", "Diwali"],
    aqi: 142, noise: 72, waste: 258, carbon: 56, recovery: 71,
    trend: trend(142),
  },

  // ── Haryana ────────────────────────────────────────────────────────────────
  Gurugram: {
    state: "Haryana", region: "North",
    color: "#e879f9",
    festivals: ["Diwali", "Holi", "Navratri", "Baisakhi"],
    aqi: 268, noise: 90, waste: 500, carbon: 86, recovery: 40,
    trend: trend(268),
  },
  Faridabad: {
    state: "Haryana", region: "North",
    color: "#d946ef",
    festivals: ["Diwali", "Holi", "Baisakhi"],
    aqi: 285, noise: 92, waste: 525, carbon: 88, recovery: 36,
    trend: trend(285),
  },
  Ambala: {
    state: "Haryana", region: "North",
    color: "#f0abfc",
    festivals: ["Baisakhi", "Diwali", "Holi"],
    aqi: 218, noise: 84, waste: 395, carbon: 75, recovery: 46,
    trend: trend(218),
  },

  // ── Himachal Pradesh ───────────────────────────────────────────────────────
  Shimla: {
    state: "Himachal Pradesh", region: "North",
    color: "#7dd3fc",
    festivals: ["Kullu Dussehra", "Lohri", "Shimla Summer Festival"],
    aqi: 78, noise: 58, waste: 142, carbon: 32, recovery: 91,
    trend: trend(78),
  },
  Dharamsala: {
    state: "Himachal Pradesh", region: "North",
    color: "#bae6fd",
    festivals: ["Losar", "Kullu Dussehra"],
    aqi: 62, noise: 48, waste: 112, carbon: 26, recovery: 95,
    trend: trend(62),
  },
  Manali: {
    state: "Himachal Pradesh", region: "North",
    color: "#e0f2fe",
    festivals: ["Kullu Dussehra", "Lohri"],
    aqi: 55, noise: 44, waste: 98, carbon: 22, recovery: 96,
    trend: trend(55),
  },

  // ── Jharkhand ──────────────────────────────────────────────────────────────
  Ranchi: {
    state: "Jharkhand", region: "East",
    color: "#4ade80",
    festivals: ["Sarhul", "Chhath Puja", "Diwali", "Karma"],
    aqi: 142, noise: 72, waste: 255, carbon: 54, recovery: 78,
    trend: trend(142),
  },
  Jamshedpur: {
    state: "Jharkhand", region: "East",
    color: "#86efac",
    festivals: ["Chhath Puja", "Diwali", "Holi"],
    aqi: 162, noise: 76, waste: 295, carbon: 61, recovery: 70,
    trend: trend(162),
  },

  // ── Karnataka ──────────────────────────────────────────────────────────────
  Bengaluru: {
    state: "Karnataka", region: "South",
    color: "#8b5cf6",
    festivals: ["Dasara", "Ugadi", "Ganesh Chaturthi", "Navratri"],
    aqi: 125, noise: 71, waste: 240, carbon: 52, recovery: 82,
    trend: trend(125),
  },
  Mysuru: {
    state: "Karnataka", region: "South",
    color: "#7c3aed",
    festivals: ["Dasara", "Ugadi"],
    aqi: 98, noise: 65, waste: 185, carbon: 42, recovery: 94,
    trend: trend(98),
  },
  Hubballi: {
    state: "Karnataka", region: "South",
    color: "#a78bfa",
    festivals: ["Ugadi", "Navratri", "Diwali"],
    aqi: 118, noise: 68, waste: 215, carbon: 47, recovery: 84,
    trend: trend(118),
  },
  Mangaluru: {
    state: "Karnataka", region: "South",
    color: "#c4b5fd",
    festivals: ["Dasara", "Christmas", "Ugadi"],
    aqi: 95, noise: 63, waste: 175, carbon: 40, recovery: 90,
    trend: trend(95),
  },

  // ── Kerala ─────────────────────────────────────────────────────────────────
  Kochi: {
    state: "Kerala", region: "South",
    color: "#34d399",
    festivals: ["Onam", "Thrissur Pooram", "Christmas", "Vishu"],
    aqi: 95, noise: 62, waste: 172, carbon: 38, recovery: 90,
    trend: trend(95),
  },
  Thiruvananthapuram: {
    state: "Kerala", region: "South",
    color: "#059669",
    festivals: ["Onam", "Attukal Pongala", "Vishu", "Christmas"],
    aqi: 88, noise: 60, waste: 158, carbon: 36, recovery: 92,
    trend: trend(88),
  },
  Kozhikode: {
    state: "Kerala", region: "South",
    color: "#6ee7b7",
    festivals: ["Onam", "Eid ul-Fitr", "Christmas"],
    aqi: 82, noise: 57, waste: 148, carbon: 33, recovery: 93,
    trend: trend(82),
  },

  // ── Madhya Pradesh ─────────────────────────────────────────────────────────
  Bhopal: {
    state: "Madhya Pradesh", region: "Central",
    color: "#818cf8",
    festivals: ["Navratri", "Diwali", "Holi", "Lokrang"],
    aqi: 175, noise: 80, waste: 318, carbon: 64, recovery: 62,
    trend: trend(175),
  },
  Indore: {
    state: "Madhya Pradesh", region: "Central",
    color: "#a5b4fc",
    festivals: ["Navratri", "Diwali", "Holi"],
    aqi: 165, noise: 78, waste: 300, carbon: 62, recovery: 65,
    trend: trend(165),
  },
  Jabalpur: {
    state: "Madhya Pradesh", region: "Central",
    color: "#c7d2fe",
    festivals: ["Diwali", "Holi", "Navratri"],
    aqi: 172, noise: 79, waste: 312, carbon: 63, recovery: 63,
    trend: trend(172),
  },
  Gwalior: {
    state: "Madhya Pradesh", region: "Central",
    color: "#e0e7ff",
    festivals: ["Tansen Music Festival", "Diwali", "Holi"],
    aqi: 188, noise: 82, waste: 342, carbon: 67, recovery: 58,
    trend: trend(188),
  },

  // ── Maharashtra ────────────────────────────────────────────────────────────
  Mumbai: {
    state: "Maharashtra", region: "West",
    color: "#f97316",
    festivals: ["Ganesh Chaturthi", "Navratri", "Diwali", "Holi", "Gudi Padwa"],
    aqi: 198, noise: 91, waste: 430, carbon: 78, recovery: 55,
    trend: trend(198),
  },
  Pune: {
    state: "Maharashtra", region: "West",
    color: "#4ade80",
    festivals: ["Ganesh Chaturthi", "Navratri", "Diwali", "Gudi Padwa"],
    aqi: 132, noise: 72, waste: 250, carbon: 54, recovery: 81,
    trend: trend(132),
  },
  Nagpur: {
    state: "Maharashtra", region: "West",
    color: "#fb923c",
    festivals: ["Ganesh Chaturthi", "Diwali", "Holi"],
    aqi: 158, noise: 76, waste: 288, carbon: 62, recovery: 68,
    trend: trend(158),
  },
  Nashik: {
    state: "Maharashtra", region: "West",
    color: "#fdba74",
    festivals: ["Ganesh Chaturthi", "Kumbh Mela", "Diwali"],
    aqi: 142, noise: 73, waste: 260, carbon: 56, recovery: 74,
    trend: trend(142),
  },

  // ── Manipur ────────────────────────────────────────────────────────────────
  Imphal: {
    state: "Manipur", region: "Northeast",
    color: "#a3e635",
    festivals: ["Yaosang", "Ningol Chakouba", "Diwali", "Cheiraoba"],
    aqi: 88, noise: 55, waste: 158, carbon: 34, recovery: 90,
    trend: trend(88),
  },

  // ── Meghalaya ──────────────────────────────────────────────────────────────
  Shillong: {
    state: "Meghalaya", region: "Northeast",
    color: "#bef264",
    festivals: ["Nongkrem", "Christmas", "Wangala", "Behdeinkhlam"],
    aqi: 68, noise: 48, waste: 122, carbon: 26, recovery: 95,
    trend: trend(68),
  },

  // ── Mizoram ────────────────────────────────────────────────────────────────
  Aizawl: {
    state: "Mizoram", region: "Northeast",
    color: "#d9f99d",
    festivals: ["Chapchar Kut", "Pawl Kut", "Christmas", "Mim Kut"],
    aqi: 58, noise: 44, waste: 105, carbon: 22, recovery: 97,
    trend: trend(58),
  },

  // ── Nagaland ───────────────────────────────────────────────────────────────
  Kohima: {
    state: "Nagaland", region: "Northeast",
    color: "#ecfccb",
    festivals: ["Hornbill Festival", "Sekrenyi", "Moatsu"],
    aqi: 62, noise: 45, waste: 112, carbon: 24, recovery: 96,
    trend: trend(62),
  },
  Dimapur: {
    state: "Nagaland", region: "Northeast",
    color: "#f7fee7",
    festivals: ["Hornbill Festival", "Diwali", "Christmas"],
    aqi: 78, noise: 52, waste: 140, carbon: 30, recovery: 91,
    trend: trend(78),
  },

  // ── Odisha ─────────────────────────────────────────────────────────────────
  Bhubaneswar: {
    state: "Odisha", region: "East",
    color: "#22c55e",
    festivals: ["Rath Yatra", "Durga Puja", "Diwali", "Raja Parba"],
    aqi: 138, noise: 70, waste: 248, carbon: 52, recovery: 80,
    trend: trend(138),
  },
  Puri: {
    state: "Odisha", region: "East",
    color: "#16a34a",
    festivals: ["Rath Yatra", "Diwali", "Raja Parba"],
    aqi: 118, noise: 65, waste: 215, carbon: 46, recovery: 85,
    trend: trend(118),
  },
  Cuttack: {
    state: "Odisha", region: "East",
    color: "#86efac",
    festivals: ["Durgashtami", "Diwali", "Bali Yatra"],
    aqi: 145, noise: 73, waste: 265, carbon: 55, recovery: 77,
    trend: trend(145),
  },

  // ── Punjab ─────────────────────────────────────────────────────────────────
  Amritsar: {
    state: "Punjab", region: "North",
    color: "#fb923c",
    festivals: ["Baisakhi", "Lohri", "Diwali", "Gurpurab"],
    aqi: 188, noise: 82, waste: 340, carbon: 68, recovery: 60,
    trend: trend(188),
  },
  Ludhiana: {
    state: "Punjab", region: "North",
    color: "#fdba74",
    festivals: ["Baisakhi", "Lohri", "Diwali", "Holi"],
    aqi: 205, noise: 85, waste: 370, carbon: 72, recovery: 54,
    trend: trend(205),
  },
  Jalandhar: {
    state: "Punjab", region: "North",
    color: "#fed7aa",
    festivals: ["Baisakhi", "Lohri", "Diwali"],
    aqi: 198, noise: 83, waste: 358, carbon: 70, recovery: 56,
    trend: trend(198),
  },

  // ── Rajasthan ──────────────────────────────────────────────────────────────
  Jaipur: {
    state: "Rajasthan", region: "North",
    color: "#ec4899",
    festivals: ["Teej", "Pushkar Camel Fair", "Diwali", "Navratri", "Holi"],
    aqi: 210, noise: 88, waste: 380, carbon: 74, recovery: 49,
    trend: trend(210),
  },
  Jodhpur: {
    state: "Rajasthan", region: "North",
    color: "#f472b6",
    festivals: ["Pushkar Camel Fair", "Navratri", "Diwali", "Holi"],
    aqi: 192, noise: 80, waste: 348, carbon: 68, recovery: 55,
    trend: trend(192),
  },
  Udaipur: {
    state: "Rajasthan", region: "North",
    color: "#f9a8d4",
    festivals: ["Mewar Festival", "Diwali", "Holi", "Navratri"],
    aqi: 165, noise: 75, waste: 298, carbon: 62, recovery: 64,
    trend: trend(165),
  },
  Kota: {
    state: "Rajasthan", region: "North",
    color: "#fbcfe8",
    festivals: ["Dussehra Mela", "Diwali", "Holi"],
    aqi: 198, noise: 83, waste: 358, carbon: 70, recovery: 53,
    trend: trend(198),
  },

  // ── Sikkim ─────────────────────────────────────────────────────────────────
  Gangtok: {
    state: "Sikkim", region: "Northeast",
    color: "#c4b5fd",
    festivals: ["Losar", "Saga Dawa", "Tihar", "Pang Lhabsol"],
    aqi: 55, noise: 42, waste: 98, carbon: 20, recovery: 97,
    trend: trend(55),
  },

  // ── Tamil Nadu ─────────────────────────────────────────────────────────────
  Chennai: {
    state: "Tamil Nadu", region: "South",
    color: "#06b6d4",
    festivals: ["Pongal", "Jallikattu", "Navratri", "Diwali", "Karthigai Deepam"],
    aqi: 142, noise: 76, waste: 275, carbon: 58, recovery: 78,
    trend: trend(142),
  },
  Madurai: {
    state: "Tamil Nadu", region: "South",
    color: "#22d3ee",
    festivals: ["Pongal", "Meenakshi Tirukalyanam", "Diwali", "Chithirai Festival"],
    aqi: 125, noise: 70, waste: 228, carbon: 50, recovery: 83,
    trend: trend(125),
  },
  Coimbatore: {
    state: "Tamil Nadu", region: "South",
    color: "#67e8f9",
    festivals: ["Pongal", "Navratri", "Diwali"],
    aqi: 115, noise: 66, waste: 208, carbon: 46, recovery: 85,
    trend: trend(115),
  },
  Tiruchirappalli: {
    state: "Tamil Nadu", region: "South",
    color: "#a5f3fc",
    festivals: ["Pongal", "Diwali", "Karthigai Deepam"],
    aqi: 108, noise: 64, waste: 195, carbon: 43, recovery: 87,
    trend: trend(108),
  },

  // ── Telangana ──────────────────────────────────────────────────────────────
  Hyderabad: {
    state: "Telangana", region: "South",
    color: "#eab308",
    festivals: ["Bathukamma", "Bonalu", "Eid ul-Fitr", "Diwali", "Ganesh Chaturthi"],
    aqi: 155, noise: 78, waste: 295, carbon: 61, recovery: 68,
    trend: trend(155),
  },
  Warangal: {
    state: "Telangana", region: "South",
    color: "#facc15",
    festivals: ["Bathukamma", "Bonalu", "Diwali"],
    aqi: 138, noise: 73, waste: 252, carbon: 55, recovery: 75,
    trend: trend(138),
  },

  // ── Tripura ────────────────────────────────────────────────────────────────
  Agartala: {
    state: "Tripura", region: "Northeast",
    color: "#fde047",
    festivals: ["Kharchi Puja", "Durga Puja", "Diwali", "Garia Puja"],
    aqi: 105, noise: 60, waste: 188, carbon: 40, recovery: 88,
    trend: trend(105),
  },

  // ── Uttar Pradesh ──────────────────────────────────────────────────────────
  Lucknow: {
    state: "Uttar Pradesh", region: "North",
    color: "#a78bfa",
    festivals: ["Diwali", "Holi", "Navratri", "Eid ul-Fitr", "Dussehra"],
    aqi: 232, noise: 90, waste: 420, carbon: 80, recovery: 44,
    trend: trend(232),
  },
  Varanasi: {
    state: "Uttar Pradesh", region: "North",
    color: "#f472b6",
    festivals: ["Diwali", "Dev Deepawali", "Holi", "Makar Sankranti", "Kashi Vishwanath"],
    aqi: 265, noise: 92, waste: 490, carbon: 85, recovery: 40,
    trend: trend(265),
  },
  Agra: {
    state: "Uttar Pradesh", region: "North",
    color: "#fb7185",
    festivals: ["Diwali", "Holi", "Eid ul-Fitr", "Taj Mahotsav"],
    aqi: 248, noise: 88, waste: 460, carbon: 82, recovery: 42,
    trend: trend(248),
  },
  Kanpur: {
    state: "Uttar Pradesh", region: "North",
    color: "#fda4af",
    festivals: ["Diwali", "Holi", "Navratri", "Chhath Puja"],
    aqi: 280, noise: 94, waste: 520, carbon: 88, recovery: 36,
    trend: trend(280),
  },
  Prayagraj: {
    state: "Uttar Pradesh", region: "North",
    color: "#ffe4e6",
    festivals: ["Kumbh Mela", "Diwali", "Holi", "Makar Sankranti"],
    aqi: 255, noise: 88, waste: 465, carbon: 83, recovery: 41,
    trend: trend(255),
  },

  // ── Uttarakhand ────────────────────────────────────────────────────────────
  Dehradun: {
    state: "Uttarakhand", region: "North",
    color: "#93c5fd",
    festivals: ["Kumbh Mela", "Diwali", "Holi", "Phool Dei"],
    aqi: 118, noise: 66, waste: 210, carbon: 44, recovery: 82,
    trend: trend(118),
  },
  Haridwar: {
    state: "Uttarakhand", region: "North",
    color: "#bfdbfe",
    festivals: ["Kumbh Mela", "Kanwar Yatra", "Makar Sankranti", "Diwali"],
    aqi: 135, noise: 70, waste: 248, carbon: 52, recovery: 78,
    trend: trend(135),
  },
  Nainital: {
    state: "Uttarakhand", region: "North",
    color: "#dbeafe",
    festivals: ["Diwali", "Holi", "Phool Dei"],
    aqi: 72, noise: 52, waste: 128, carbon: 28, recovery: 92,
    trend: trend(72),
  },

  // ── West Bengal ────────────────────────────────────────────────────────────
  Kolkata: {
    state: "West Bengal", region: "East",
    color: "#10b981",
    festivals: ["Durga Puja", "Kali Puja", "Rath Yatra", "Holi", "Saraswati Puja"],
    aqi: 178, noise: 82, waste: 320, carbon: 65, recovery: 71,
    trend: trend(178),
  },
  Siliguri: {
    state: "West Bengal", region: "East",
    color: "#34d399",
    festivals: ["Durga Puja", "Diwali", "Holi", "Losar"],
    aqi: 128, noise: 68, waste: 232, carbon: 50, recovery: 80,
    trend: trend(128),
  },
  Durgapur: {
    state: "West Bengal", region: "East",
    color: "#6ee7b7",
    festivals: ["Durga Puja", "Kali Puja", "Diwali"],
    aqi: 158, noise: 75, waste: 288, carbon: 62, recovery: 70,
    trend: trend(158),
  },

  // ── Union Territories ──────────────────────────────────────────────────────
  Delhi: {
    state: "Delhi (UT)", region: "North",
    color: "#f43f5e",
    festivals: ["Diwali", "Holi", "Navratri", "Dussehra", "Eid ul-Fitr"],
    aqi: 312, noise: 98, waste: 560, carbon: 92, recovery: 38,
    trend: trend(312),
  },
  Chandigarh: {
    state: "Chandigarh (UT)", region: "North",
    color: "#38bdf8",
    festivals: ["Baisakhi", "Lohri", "Navratri", "Diwali"],
    aqi: 148, noise: 72, waste: 268, carbon: 56, recovery: 72,
    trend: trend(148),
  },
  Puducherry: {
    state: "Puducherry (UT)", region: "South",
    color: "#0ea5e9",
    festivals: ["Pongal", "Bastille Day", "Diwali", "Christmas"],
    aqi: 82, noise: 56, waste: 148, carbon: 32, recovery: 91,
    trend: trend(82),
  },
  Srinagar: {
    state: "Jammu & Kashmir (UT)", region: "North",
    color: "#a5f3fc",
    festivals: ["Eid ul-Fitr", "Eid ul-Adha", "Shikara Festival", "Tulip Festival"],
    aqi: 88, noise: 62, waste: 162, carbon: 36, recovery: 88,
    trend: trend(88),
  },
  Jammu: {
    state: "Jammu & Kashmir (UT)", region: "North",
    color: "#cffafe",
    festivals: ["Navratri", "Diwali", "Baisakhi", "Lohri"],
    aqi: 145, noise: 72, waste: 268, carbon: 55, recovery: 74,
    trend: trend(145),
  },
  Leh: {
    state: "Ladakh (UT)", region: "North",
    color: "#e0f2fe",
    festivals: ["Losar", "Hemis Festival", "Ladakh Festival"],
    aqi: 52, noise: 45, waste: 90, carbon: 22, recovery: 96,
    trend: trend(52),
  },
  "Port Blair": {
    state: "Andaman & Nicobar (UT)", region: "Island",
    color: "#1d4ed8",
    festivals: ["Island Tourism Festival", "Subhash Mela", "Christmas"],
    aqi: 48, noise: 42, waste: 85, carbon: 18, recovery: 97,
    trend: trend(48),
  },
  Silvassa: {
    state: "Dadra & Nagar Haveli (UT)", region: "West",
    color: "#3b82f6",
    festivals: ["Diwali", "Holi", "Tribal Festival"],
    aqi: 95, noise: 60, waste: 172, carbon: 38, recovery: 88,
    trend: trend(95),
  },
  Kavaratti: {
    state: "Lakshadweep (UT)", region: "Island",
    color: "#60a5fa",
    festivals: ["Eid ul-Fitr", "Eid ul-Adha"],
    aqi: 32, noise: 36, waste: 58, carbon: 14, recovery: 99,
    trend: trend(32),
  },
};

// ─── All Indian Festivals (for filter) ───────────────────────────────────────
export const festivalsList = [
  // Pan-India
  { name: "Diwali",              emoji: "🪔", region: "Pan-India" },
  { name: "Holi",                emoji: "🎨", region: "Pan-India" },
  { name: "Navratri",            emoji: "🕺", region: "Pan-India" },
  { name: "Dussehra",            emoji: "🏹", region: "Pan-India" },
  { name: "Makar Sankranti",     emoji: "🪁", region: "Pan-India" },
  { name: "Eid ul-Fitr",         emoji: "🌙", region: "Pan-India" },
  { name: "Eid ul-Adha",         emoji: "🌙", region: "Pan-India" },
  { name: "Christmas",           emoji: "🎄", region: "Pan-India" },
  // North India
  { name: "Baisakhi",            emoji: "🌾", region: "North" },
  { name: "Lohri",               emoji: "🔥", region: "North" },
  { name: "Gurpurab",            emoji: "🙏", region: "North" },
  { name: "Dev Deepawali",       emoji: "🪔", region: "North" },
  { name: "Teej",                emoji: "🌿", region: "Rajasthan" },
  { name: "Pushkar Camel Fair",  emoji: "🐪", region: "Rajasthan" },
  { name: "Mewar Festival",      emoji: "🚣", region: "Rajasthan" },
  { name: "Dussehra Mela",       emoji: "🎭", region: "Rajasthan" },
  { name: "Kullu Dussehra",      emoji: "🏔️", region: "Himachal Pradesh" },
  { name: "Shimla Summer Festival",emoji:"⛰️", region: "Himachal Pradesh" },
  { name: "Kumbh Mela",          emoji: "🙏", region: "UP / Uttarakhand" },
  { name: "Kanwar Yatra",        emoji: "🚶", region: "Uttarakhand" },
  { name: "Phool Dei",           emoji: "🌸", region: "Uttarakhand" },
  { name: "Taj Mahotsav",        emoji: "🏛️", region: "UP" },
  { name: "Kashi Vishwanath",    emoji: "🔔", region: "UP" },
  { name: "Tulip Festival",      emoji: "🌷", region: "J&K" },
  { name: "Shikara Festival",    emoji: "🚣", region: "J&K" },
  { name: "Losar",               emoji: "🎊", region: "Ladakh / HP / NE" },
  { name: "Hemis Festival",      emoji: "🎭", region: "Ladakh" },
  { name: "Ladakh Festival",     emoji: "🏔️", region: "Ladakh" },
  // East India
  { name: "Durga Puja",          emoji: "🙏", region: "East" },
  { name: "Kali Puja",           emoji: "🙏", region: "East" },
  { name: "Saraswati Puja",      emoji: "📚", region: "East" },
  { name: "Rath Yatra",          emoji: "🚂", region: "Odisha" },
  { name: "Raja Parba",          emoji: "🌸", region: "Odisha" },
  { name: "Bali Yatra",          emoji: "⛵", region: "Odisha" },
  { name: "Durgashtami",         emoji: "🙏", region: "Odisha" },
  { name: "Chhath Puja",         emoji: "☀️", region: "Bihar / UP" },
  { name: "Pitru Paksha",        emoji: "🙏", region: "Bihar" },
  { name: "Sarhul",              emoji: "🌺", region: "Jharkhand" },
  { name: "Karma",               emoji: "🌿", region: "Jharkhand" },
  { name: "Bihu",                emoji: "🥁", region: "Assam" },
  { name: "Kharchi Puja",        emoji: "🙏", region: "Tripura" },
  { name: "Garia Puja",          emoji: "🌺", region: "Tripura" },
  { name: "Mopin",               emoji: "🎊", region: "Arunachal Pradesh" },
  { name: "Solung",              emoji: "🌾", region: "Arunachal Pradesh" },
  { name: "Dree",                emoji: "🌿", region: "Arunachal Pradesh" },
  { name: "Yaosang",             emoji: "🎭", region: "Manipur" },
  { name: "Ningol Chakouba",     emoji: "🍽️", region: "Manipur" },
  { name: "Cheiraoba",           emoji: "🎊", region: "Manipur" },
  { name: "Nongkrem",            emoji: "🥁", region: "Meghalaya" },
  { name: "Wangala",             emoji: "🥁", region: "Meghalaya" },
  { name: "Behdeinkhlam",        emoji: "🌧️", region: "Meghalaya" },
  { name: "Chapchar Kut",        emoji: "🌿", region: "Mizoram" },
  { name: "Pawl Kut",            emoji: "🌾", region: "Mizoram" },
  { name: "Mim Kut",             emoji: "🌽", region: "Mizoram" },
  { name: "Hornbill Festival",   emoji: "🐦", region: "Nagaland" },
  { name: "Sekrenyi",            emoji: "🎊", region: "Nagaland" },
  { name: "Moatsu",              emoji: "🌿", region: "Nagaland" },
  // South India
  { name: "Pongal",              emoji: "🌾", region: "Tamil Nadu" },
  { name: "Jallikattu",          emoji: "🐂", region: "Tamil Nadu" },
  { name: "Meenakshi Tirukalyanam",emoji:"🏛️",region: "Tamil Nadu" },
  { name: "Chithirai Festival",  emoji: "🎭", region: "Tamil Nadu" },
  { name: "Karthigai Deepam",    emoji: "🔥", region: "Tamil Nadu" },
  { name: "Dasara",              emoji: "👑", region: "Karnataka" },
  { name: "Ugadi",               emoji: "🌸", region: "South" },
  { name: "Onam",                emoji: "🌺", region: "Kerala" },
  { name: "Thrissur Pooram",     emoji: "🐘", region: "Kerala" },
  { name: "Attukal Pongala",     emoji: "🙏", region: "Kerala" },
  { name: "Vishu",               emoji: "🌟", region: "Kerala" },
  { name: "Bathukamma",          emoji: "🌸", region: "Telangana" },
  { name: "Bonalu",              emoji: "🥁", region: "Telangana" },
  { name: "Brahmotsavam",        emoji: "🔔", region: "Andhra Pradesh" },
  { name: "Bastille Day",        emoji: "🇫🇷", region: "Puducherry" },
  // West India
  { name: "Ganesh Chaturthi",    emoji: "🐘", region: "Maharashtra" },
  { name: "Gudi Padwa",          emoji: "🪅", region: "Maharashtra" },
  { name: "Uttarayan",           emoji: "🪁", region: "Gujarat" },
  { name: "Carnival",            emoji: "🎭", region: "Goa" },
  { name: "Shigmo",              emoji: "🎊", region: "Goa" },
  // Central India
  { name: "Bastar Dussehra",     emoji: "🎭", region: "Chhattisgarh" },
  { name: "Lokrang",             emoji: "🎨", region: "Madhya Pradesh" },
  { name: "Tansen Music Festival",emoji:"🎵", region: "Madhya Pradesh" },
  // Northeast
  { name: "Saga Dawa",           emoji: "🙏", region: "Sikkim" },
  { name: "Tihar",               emoji: "🪔", region: "Sikkim / NE" },
  { name: "Pang Lhabsol",        emoji: "⛰️", region: "Sikkim" },
  // Islands
  { name: "Island Tourism Festival",emoji:"🏝️",region: "Andaman" },
  { name: "Subhash Mela",        emoji: "🎡", region: "Andaman" },
  { name: "Tribal Festival",     emoji: "🥁", region: "Dadra & NH" },
];

// ─── Leaderboard ──────────────────────────────────────────────────────────────
export const leaderboard = [
  { city: "Mysuru",    medal: "🥇", recoveryRate: 94, aqiRecovery: 92, wasteRecovery: 96, badge: "Green Hero" },
  { city: "Pune",      medal: "🥈", recoveryRate: 81, aqiRecovery: 78, wasteRecovery: 83, badge: "Moderate" },
  { city: "Kolkata",   medal: "🥈", recoveryRate: 71, aqiRecovery: 68, wasteRecovery: 74, badge: "Moderate" },
  { city: "Mumbai",    medal: "🥉", recoveryRate: 59, aqiRecovery: 55, wasteRecovery: 62, badge: "Critical" },
  { city: "Delhi",     medal: "🥉", recoveryRate: 38, aqiRecovery: 32, wasteRecovery: 44, badge: "Critical" },
  { city: "Patna",     medal: "🥉", recoveryRate: 29, aqiRecovery: 25, wasteRecovery: 33, badge: "Critical" },
];

// ─── Analytics Trend ──────────────────────────────────────────────────────────
export const analyticsTrend = [
  { day: "D-7", aqi: 72,  noise: 54, waste: 120, recovery: 95 },
  { day: "D-5", aqi: 88,  noise: 63, waste: 160, recovery: 91 },
  { day: "D-3", aqi: 130, noise: 74, waste: 240, recovery: 82 },
  { day: "D-1", aqi: 185, noise: 87, waste: 360, recovery: 68 },
  { day: "D0",  aqi: 247, noise: 96, waste: 480, recovery: 42 },
  { day: "D+2", aqi: 195, noise: 83, waste: 370, recovery: 58 },
  { day: "D+4", aqi: 138, noise: 69, waste: 255, recovery: 74 },
  { day: "D+7", aqi: 74,  noise: 53, waste: 125, recovery: 94 },
];

// ─── Heatmap Zones ────────────────────────────────────────────────────────────
export const heatmapZones = {
  before: [
    { id: "z1", label: "Esplanade",  x: 40,  y: 30,  r: 38, level: "green" },
    { id: "z2", label: "Salt Lake",  x: 150, y: 45,  r: 30, level: "green" },
    { id: "z3", label: "Howrah",     x: 35,  y: 110, r: 32, level: "green" },
    { id: "z4", label: "Gariahat",   x: 130, y: 120, r: 28, level: "yellow" },
    { id: "z5", label: "Dum Dum",    x: 210, y: 60,  r: 26, level: "green" },
    { id: "z6", label: "Tollygunge", x: 90,  y: 170, r: 25, level: "green" },
  ],
  during: [
    { id: "z1", label: "Esplanade",  x: 40,  y: 30,  r: 55, level: "red" },
    { id: "z2", label: "Salt Lake",  x: 150, y: 45,  r: 45, level: "red" },
    { id: "z3", label: "Howrah",     x: 35,  y: 110, r: 48, level: "yellow" },
    { id: "z4", label: "Gariahat",   x: 130, y: 120, r: 42, level: "red" },
    { id: "z5", label: "Dum Dum",    x: 210, y: 60,  r: 38, level: "yellow" },
    { id: "z6", label: "Tollygunge", x: 90,  y: 170, r: 35, level: "yellow" },
  ],
  after: [
    { id: "z1", label: "Esplanade",  x: 40,  y: 30,  r: 40, level: "yellow" },
    { id: "z2", label: "Salt Lake",  x: 150, y: 45,  r: 32, level: "green" },
    { id: "z3", label: "Howrah",     x: 35,  y: 110, r: 35, level: "yellow" },
    { id: "z4", label: "Gariahat",   x: 130, y: 120, r: 30, level: "yellow" },
    { id: "z5", label: "Dum Dum",    x: 210, y: 60,  r: 28, level: "green" },
    { id: "z6", label: "Tollygunge", x: 90,  y: 170, r: 27, level: "green" },
  ],
};

// ─── Gamification Badges ──────────────────────────────────────────────────────
export const badges = [
  { id: "hero",      name: "Green Hero",      icon: "🌍", desc: "Reduced personal carbon footprint by 50%", points: 500, color: "emerald" },
  { id: "warrior",   name: "Eco Warrior",     icon: "⚡", desc: "Reported 10+ environmental violations",    points: 300, color: "amber" },
  { id: "protector", name: "Earth Protector", icon: "🛡️", desc: "Participated in 5 green initiatives",     points: 200, color: "sky" },
];

// ─── Citizen Report Hotspots ───────────────────────────────────────────────────
export const hotspots = [
  { id: 1, type: "Garbage", location: "Esplanade, Kolkata",  severity: "High",   time: "2h ago",  icon: "🗑️" },
  { id: 2, type: "Smoke",   location: "Dharmatala, Kolkata", severity: "Severe", time: "45m ago", icon: "💨" },
  { id: 3, type: "Noise",   location: "Salt Lake Sec V",     severity: "Medium", time: "1h ago",  icon: "🔊" },
  { id: 4, type: "Garbage", location: "Howrah Bridge",       severity: "High",   time: "3h ago",  icon: "🗑️" },
];
