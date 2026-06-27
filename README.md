# 🌿 EcoPulse

> **AI-powered urban environmental intelligence dashboard for festival impact monitoring.**

EcoPulse is a React-based web application that visualizes, predicts, and simulates the environmental impact of urban festivals. It empowers city officials, researchers, and citizens with real-time data storytelling, interactive simulations, and crowd-sourced reporting — all through a sleek, dark-mode UI.

---

## ✨ Features

### 🕐 1. Environmental Timeline Slider
Explore historical environmental data across festival days (Day −7 to Day +7). Watch how AQI, noise levels, waste generation, and recovery rates evolve before, during, and after a festival event.

### 🏙️ 2. City Comparison
Compare environmental metrics side-by-side across major Indian cities — Kolkata, Delhi, Mumbai, Bangalore, Chennai, Hyderabad, Pune, and Patna. Visualize differences in pollution patterns with animated charts powered by Recharts.

### ⚡ 3. Festival Impact Predictor
A configurable prediction engine that estimates environmental risk based on:
- **City** & **Festival** type
- **Crowd size** (5K – 500K)
- **Firecracker intensity** (0–10 scale)
- **Weather conditions** (Clear, Foggy, Windy, Humid, etc.)
- **Event duration** (1–10 days)

Outputs include AQI increase, noise level rise, waste generation, and an animated **Risk Gauge Score (0–100)**.

### 🌐 4. AI Digital Twin Simulation
Toggle eco-friendly interventions and watch real-time metrics update instantly:
| Intervention | Impact |
|---|---|
| Reduce Crackers by 40% | −32 AQI, −28 dB noise |
| Increase Public Transport | −12 AQI, −18 carbon pts |
| +50 Recycling Stations | −25 T waste |
| Eco-Friendly Idols | −18 T waste, −10 carbon pts |

### 📖 5. AI Storytelling Engine
Translates complex environmental metrics into human-friendly narrative cards with severity badges (Good / Warning / Severe). Stories are shareable directly to **WhatsApp** and **Twitter/X**.

### 🗺️ 6. Environmental Heatmap
An interactive map view visualizing pollution hotspots and environmental stress zones across the city during festival periods.

### 🏆 7. City Leaderboard
A gamified leaderboard ranking cities by their environmental performance scores, encouraging healthy competition toward greener festivals.

### 📋 8. Citizen Report
A crowd-sourced reporting module that lets citizens submit environmental observations, helping build a real-time community-driven data layer.

### 📊 9. Analytics Dashboard
In-depth charts and trend analysis covering long-term environmental data, festival impact comparisons, and recovery timelines.

### 🎮 10. Gamification
Earn eco-badges, track personal impact scores, and complete green challenges to encourage environmentally responsible behaviour during festivals.

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| **Framework** | React 19 + Vite 8 |
| **Styling** | Tailwind CSS v3 |
| **Animations** | Framer Motion |
| **Charts** | Recharts |
| **Icons** | Lucide React |
| **Linting** | ESLint |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18 or higher
- **npm** v9 or higher

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/ecopulse.git
cd ecopulse

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The app will be available at **http://localhost:5173**

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint checks |

---

## 📁 Project Structure

```
EcoPulse/
├── public/                   # Static assets
├── src/
│   ├── components/
│   │   ├── Navbar.jsx          # Top navigation bar
│   │   ├── HeroSection.jsx     # Landing hero section
│   │   ├── TimelineSlider.jsx  # Festival timeline explorer
│   │   ├── CityComparison.jsx  # Multi-city data comparison
│   │   ├── ImpactPredictor.jsx # Festival impact prediction form
│   │   ├── DigitalTwin.jsx     # Eco-intervention simulator
│   │   ├── AIStorytelling.jsx  # AI narrative story cards
│   │   ├── EnvHeatmap.jsx      # Environmental heatmap
│   │   ├── Leaderboard.jsx     # City eco-performance rankings
│   │   ├── CitizenReport.jsx   # Crowd-sourced reporting
│   │   ├── Analytics.jsx       # Analytics & trend charts
│   │   └── Gamification.jsx    # Eco-challenge & badge system
│   ├── data/
│   │   └── mockData.js         # Simulated environmental datasets
│   ├── App.jsx                 # Root application component
│   └── index.css               # Global styles & design tokens
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## 🎨 Design Philosophy

EcoPulse follows a **dark-mode first** design language with:
- **Slate-950** deep background for reduced eye strain
- **Emerald green** as the primary accent — symbolizing ecology and nature
- **Glassmorphism** card components with subtle borders
- **Framer Motion** micro-animations for smooth, responsive interactions
- Semantic color-coded severity system: 🟢 Emerald (Good) · 🟡 Amber (Warning) · 🔴 Rose (Severe)

---

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a new branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'Add your feature'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <p>Built with 💚 for a greener, data-driven future</p>
  <p><strong>EcoPulse</strong> — Feel the Pulse of Your City's Environment</p>
</div>
