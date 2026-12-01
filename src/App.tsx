import { useEffect, useState } from "react";
import type { SurveyModule, ThemeMode } from "./types/survey";
import { DEFAULT_AREA_FACTORS } from "./utils/areaMath";
import type { UnitFactors } from "./components/layout/UnitSettingsModal";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import UnitSettingsModal from "./components/layout/UnitSettingsModal";
import LevelingModule from "./components/modules/LevelingModule";
import LandAreaModule from "./components/modules/LandAreaModule";
import TraverseModule from "./components/modules/TraverseModule";
import EarthworkModule from "./components/modules/EarthworkModule";
import CurveTacheoModule from "./components/modules/CurveTacheoModule";

export default function App() {
  const [active, setActive] = useState<SurveyModule>("leveling");
  const [showSettings, setShowSettings] = useState(false);
  const [factors, setFactors] = useState<UnitFactors>(DEFAULT_AREA_FACTORS);
  const [theme, setTheme] = useState<ThemeMode>(() => localStorage.getItem("fieldnote-theme") === "dark" ? "dark" : "light");
  useEffect(() => {
    localStorage.setItem("fieldnote-theme", theme);
  }, [theme]);
  return <div className="app-shell" data-theme={theme}>
    <Sidebar active={active} onChange={setActive} onSettings={() => setShowSettings(true)} />
    <main className="main-shell"><Header active={active} onChange={setActive} onSettings={() => setShowSettings(true)} theme={theme} onThemeChange={setTheme} /><div className="content-area">
      <section hidden={active !== "leveling"}><LevelingModule /></section>
      <section hidden={active !== "area"}><LandAreaModule factors={factors} /></section>
      <section hidden={active !== "traverse"}><TraverseModule /></section>
      <section hidden={active !== "earthwork"}><EarthworkModule /></section>
      <section hidden={active !== "curves"}><CurveTacheoModule /></section>
      <Footer />
    </div></main>
    {showSettings && <UnitSettingsModal value={factors} onClose={() => setShowSettings(false)} onSave={setFactors} />}
  </div>;
}
