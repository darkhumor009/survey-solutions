import { useEffect, useState } from "react";
import { Command, CornerDownLeft, Ruler, Map, Compass, Mountain, Waves, Search, Settings2, Moon, Sun } from "lucide-react";
import type { SurveyModule, ThemeMode } from "../../types/survey";

const titles: Record<SurveyModule, string> = {
  leveling: "Leveling & reduced levels",
  area: "Land area & plot division",
  traverse: "Traverse adjustment",
  earthwork: "Earthwork estimator",
  curves: "Curves & tacheometry",
};

const moduleOptions: Array<{ id: SurveyModule; label: string; detail: string }> = [
  { id: "leveling", label: "Leveling & RL", detail: "Field book and arithmetic check" },
  { id: "area", label: "Land area", detail: "Parcel area and local units" },
  { id: "traverse", label: "Traverse", detail: "Bowditch traverse adjustment" },
  { id: "earthwork", label: "Earthwork", detail: "Cut, fill and volume model" },
  { id: "curves", label: "Curves & tacheo", detail: "Circular curve and stadia" },
];
const moduleIcons = { leveling: Ruler, area: Map, traverse: Compass, earthwork: Mountain, curves: Waves };

export default function Header({ active, onChange, onSettings, theme, onThemeChange }: {
  active: SurveyModule;
  onChange: (module: SurveyModule) => void;
  onSettings: () => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setSearchOpen(true); }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);
  const matches = moduleOptions.filter((option) => `${option.label} ${option.detail}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
    <header className="topbar">
      <div className="breadcrumb"><span>Survey workspace</span><span className="crumb-sep">/</span><b>{titles[active]}</b></div>
      <div className="topbar-actions">
        <button className="search-trigger" aria-label="Search modules" onClick={() => setSearchOpen(true)}><Search size={15} /><span>Search tools</span><kbd><Command size={11} /> K</kbd></button>
        <button
          className="icon-button theme-toggle"
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          aria-pressed={theme === "dark"}
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          onClick={() => onThemeChange(theme === "light" ? "dark" : "light")}
        >{theme === "light" ? <Moon size={16} /> : <Sun size={16} />}</button>
        <button className="icon-button help-button" aria-label="Unit settings" title="Unit settings" onClick={onSettings}><Settings2 size={17} /></button>
      </div>
    </header>
    {searchOpen && <div className="command-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}>
      <section className="command-palette" role="dialog" aria-modal="true" aria-label="Search survey modules">
        <div className="command-search"><Search size={16} /><input autoFocus placeholder="Search survey modules…" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>ESC</kbd></div>
        <div className="command-results">{matches.length ? matches.map((option) => { const Icon = moduleIcons[option.id]; return <button key={option.id} className={option.id === active ? "current" : ""} onClick={() => { onChange(option.id); setSearchOpen(false); setQuery(""); }}><span className="command-icon"><Icon size={16} /></span><span><b>{option.label}</b><small>{option.detail}</small></span><span className="command-enter"><CornerDownLeft size={15} aria-hidden="true" /></span></button>; }) : <div className="command-empty">No survey modules match “{query}”.</div>}</div>
        <div className="command-footer"><span>Navigate to a workspace</span><span><kbd>Ctrl</kbd> + <kbd>K</kbd> to search</span></div>
      </section>
    </div>}
    </>
  );
}
