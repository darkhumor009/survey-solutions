import { Box, Compass, Map, Mountain, Ruler, Settings2, Waves } from "lucide-react";
import type { SurveyModule } from "../../types/survey";
import BrandLogo from "../ui/BrandLogo";

const items: Array<{ id: SurveyModule; label: string; sub: string; icon: typeof Ruler }> = [
  { id: "leveling", label: "Leveling & RL", sub: "Field book", icon: Ruler },
  { id: "area", label: "Land area", sub: "Plot & division", icon: Map },
  { id: "traverse", label: "Traverse", sub: "Bowditch adjustment", icon: Compass },
  { id: "earthwork", label: "Earthwork", sub: "Cut & fill", icon: Mountain },
  { id: "curves", label: "Curves & tacheo", sub: "Setting out", icon: Waves },
];

interface SidebarProps {
  active: SurveyModule;
  onChange: (module: SurveyModule) => void;
  onSettings: () => void;
}

export default function Sidebar({ active, onChange, onSettings }: SidebarProps) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="Fieldnote home">
        <BrandLogo />
        <span className="brand-name">fieldnote<span className="brand-dot">.</span><small>SURVEY ENGINEERING</small></span>
      </a>
      <div className="nav-heading">WORKSPACE</div>
      <nav className="module-nav" aria-label="Survey modules">
        {items.map(({ id, label, sub, icon: Icon }) => (
          <button key={id} className={`nav-item ${active === id ? "active" : ""}`} aria-label={`${label} — ${sub}`} onClick={() => onChange(id)}>
            <span className="nav-icon"><Icon size={17} /></span>
            <span className="nav-copy"><b>{label}</b><small>{sub}</small></span>
            {active === id && <span className="active-mark" />}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note"><div className="note-icon"><Box size={16} /></div><div><b>Field-ready tools</b><small>Calculations stay in your browser.</small></div></div>
        <button className="nav-item settings-link" onClick={onSettings}><span className="nav-icon"><Settings2 size={17} /></span><span className="nav-copy"><b>Unit settings</b><small>Area conversions</small></span></button>
        <div className="sidebar-version"><span className="online-dot" /> All systems operational <span>v1.0</span></div>
      </div>
    </aside>
  );
}
