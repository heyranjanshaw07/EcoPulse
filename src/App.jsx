import './index.css';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import TimelineSlider from './components/TimelineSlider';
import CityComparison from './components/CityComparison';
import ImpactPredictor from './components/ImpactPredictor';
import DigitalTwin from './components/DigitalTwin';
import EnvHeatmap from './components/EnvHeatmap';
import Leaderboard from './components/Leaderboard';
import CitizenReport from './components/CitizenReport';
import Analytics from './components/Analytics';
import AIStorytelling from './components/AIStorytelling';
import Gamification from './components/Gamification';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="pt-16">
        <HeroSection />
        <section id="timeline">
          <TimelineSlider />
        </section>
        <section id="compare">
          <CityComparison />
        </section>
        <section id="predictor">
          <ImpactPredictor />
        </section>
        <section id="twin">
          <DigitalTwin />
        </section>
        <AIStorytelling />
        <section id="heatmap">
          <EnvHeatmap />
        </section>
        <section id="leaderboard">
          <Leaderboard />
        </section>
        <section id="report">
          <CitizenReport />
        </section>
        <section id="analytics">
          <Analytics />
        </section>
        <Gamification />
      </main>
    </div>
  );
}
