import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { EarthworkSection } from "../../types/survey";
import { crossSectionArea, earthworkVolumes } from "../../utils/earthworkMath";
import { Metric, PageIntro, Panel } from "../ui/Primitives";
import EarthworkCanvas from "../simulations/EarthworkCanvas";

const sample: EarthworkSection[] = [
  { chainage: 0, groundRL: 18.42, formationRL: 17.8, width: 8, sideSlope: 1.5 },
  { chainage: 20, groundRL: 18.05, formationRL: 17.8, width: 8, sideSlope: 1.5 },
  { chainage: 40, groundRL: 17.61, formationRL: 17.8, width: 8, sideSlope: 1.5 },
  { chainage: 60, groundRL: 18.17, formationRL: 17.8, width: 8, sideSlope: 1.5 },
];

export default function EarthworkModule() {
  const [sections, setSections] = useState(sample);
  const [selected, setSelected] = useState(0);
  const volumes = useMemo(() => earthworkVolumes(sections), [sections]);
  const areaTotals = useMemo(() => sections.reduce((total, section) => { const area = crossSectionArea(section); return { cut: total.cut + area.cut, fill: total.fill + area.fill }; }, { cut: 0, fill: 0 }), [sections]);
  const update = (index: number, key: keyof EarthworkSection, value: number) => setSections((current) => current.map((section, i) => i === index ? { ...section, [key]: value } : section));
  return <div className="module-page">
    <PageIntro eyebrow="ROAD & SITE DESIGN · 04" title="Earthwork cut & fill" description="Estimate formation cross-sections and volumes along a corridor using average end area and prismoidal methods." actions={<span className="live-tag"><span className="online-dot" /> VOLUME MODEL</span>} />
    <div className="earthwork-layout">
      <Panel title="Cross-section model" subtitle={`Chainage ${sections[selected]?.chainage ?? 0} m · ground against formation`} className="cross-section-panel">
        {sections.length > 0 && <EarthworkCanvas section={sections[Math.min(selected, sections.length - 1)]} />}
        <div className="chainage-scrubber"><span>0 m</span><input aria-label="Select chainage cross section" type="range" min="0" max={Math.max(0, sections.length - 1)} step="1" value={Math.min(selected, Math.max(0, sections.length - 1))} onChange={(event) => setSelected(Number(event.target.value))} /><span>{sections.at(-1)?.chainage ?? 0} m</span><b>Section {selected + 1} / {sections.length}</b></div>
        <div className="section-legend"><span><i className="cut-swatch" /> Cut area</span><span><i className="fill-swatch" /> Fill area</span><span>Side slope {sections[selected]?.sideSlope ?? 0}:1</span></div>
      </Panel>
      <Panel title="Volume summary" subtitle="Calculated between consecutive chainages" className="volume-panel">
        <div className="volume-big"><span>TOTAL VOLUME · PRISMOIDAL</span><b>{volumes.prismoidal.toLocaleString("en-US", { maximumFractionDigits: 2 })}<small>m³</small></b><div><span className="volume-cut-dot" /> {areaTotals.cut.toFixed(2)} m² cut area <span className="volume-separator">/</span><span className="volume-fill-dot" /> {areaTotals.fill.toFixed(2)} m² fill area</div></div>
        <div className="volume-methods"><div><span>Average end area · total {volumes.averageEndArea.toFixed(2)} m³</span><b className="volume-breakdown"><i>Cut {volumes.averageEndAreaCut.toFixed(2)} m³</i><i>Fill {volumes.averageEndAreaFill.toFixed(2)} m³</i></b></div><div><span>Prismoidal · total {volumes.prismoidal.toFixed(2)} m³</span><b className="volume-breakdown"><i>Cut {volumes.prismoidalCut.toFixed(2)} m³</i><i>Fill {volumes.prismoidalFill.toFixed(2)} m³</i></b></div></div>
        <div className="volume-equation">V = L / 6 × (A₁ + 4Aₘ + A₂)</div>
      </Panel>
    </div>
    <Panel title="Chainage sections" subtitle="Enter ground and design levels at each cross-section" action={<span className="section-count">{sections.length} sections</span>}>
      <div className="table-scroll"><table className="data-table earthwork-table"><thead><tr><th>Chainage <small>m</small></th><th>Ground RL <small>m</small></th><th>Formation RL <small>m</small></th><th>Formation width <small>m</small></th><th>Side slope <small>H:V</small></th><th>Cut area <small>m²</small></th><th>Fill area <small>m²</small></th><th /></tr></thead><tbody>{sections.map((section, index) => { const area = crossSectionArea(section); return <tr key={index} className={selected === index ? "selected-row" : ""} onClick={() => setSelected(index)}><td><input aria-label={`Section ${index + 1} chainage`} type="number" value={section.chainage} onChange={(event) => update(index, "chainage", Number(event.target.value))} /></td><td><input aria-label={`Section ${index + 1} ground RL`} type="number" step="0.01" value={section.groundRL} onChange={(event) => update(index, "groundRL", Number(event.target.value))} /></td><td><input aria-label={`Section ${index + 1} formation RL`} type="number" step="0.01" value={section.formationRL} onChange={(event) => update(index, "formationRL", Number(event.target.value))} /></td><td><input aria-label={`Section ${index + 1} formation width`} type="number" min="0.1" step="0.1" value={section.width} onChange={(event) => update(index, "width", Number(event.target.value))} /></td><td><input aria-label={`Section ${index + 1} side slope`} type="number" min="0" step="0.1" value={section.sideSlope} onChange={(event) => update(index, "sideSlope", Number(event.target.value))} /></td><td className="cut-value">{area.cut.toFixed(2)}</td><td className="fill-value">{area.fill.toFixed(2)}</td><td><button className="table-icon" title="Remove section" onClick={(event) => { event.stopPropagation(); setSections((current) => current.filter((_, i) => i !== index)); setSelected((value) => Math.max(0, Math.min(value, sections.length - 2))); }}><Trash2 size={14} /></button></td></tr>; })}</tbody></table></div>
      <button className="button button-quiet" onClick={() => { const last = sections.at(-1); setSections((current) => [...current, { ...(last ?? sample[0]), chainage: (last?.chainage ?? -20) + 20 }]); }}><Plus size={14} /> Add section</button>
    </Panel>
    <div className="earthwork-metric-strip"><Metric label="CUT VOLUME · PRISMOIDAL" value={volumes.prismoidalCut.toFixed(2)} unit="m³" tone="amber" /><Metric label="FILL VOLUME · PRISMOIDAL" value={volumes.prismoidalFill.toFixed(2)} unit="m³" tone="green" /><Metric label="AVERAGE END AREA VOLUME" value={volumes.averageEndArea.toFixed(2)} unit="m³" /><Metric label="PRISMOIDAL VOLUME" value={volumes.prismoidal.toFixed(2)} unit="m³" tone="blue" /></div>
  </div>;
}
