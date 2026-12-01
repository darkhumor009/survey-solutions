import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { TraverseLeg } from "../../types/survey";
import { traverseCoordinates } from "../../utils/traverseMath";
import { Metric, PageIntro, Panel } from "../ui/Primitives";
import TraverseCanvas from "../simulations/TraverseCanvas";

const sample: TraverseLeg[] = [
  { distance: 52.4, bearing: 2 },
  { distance: 39.8, bearing: 91 },
  { distance: 51.7, bearing: 181 },
  { distance: 40.1, bearing: 271 },
];

export default function TraverseModule() {
  const [legs, setLegs] = useState(sample);
  const [bearingMode, setBearingMode] = useState<"wcb" | "qb">("wcb");
  const [quadrants, setQuadrants] = useState<Array<{ ns: "N" | "S"; ew: "E" | "W" }>>(legs.map(() => ({ ns: "N", ew: "E" })));
  const normalized = useMemo(() => legs.map((leg, index) => ({
    ...leg,
    bearing: bearingMode === "wcb" ? ((leg.bearing % 360) + 360) % 360 : quadrants[index]?.ns === "N"
      ? (quadrants[index]?.ew === "W" ? 360 - leg.bearing : leg.bearing)
      : (quadrants[index]?.ew === "W" ? 180 + leg.bearing : 180 - leg.bearing),
  })), [legs, bearingMode, quadrants]);
  const result = useMemo(() => traverseCoordinates(normalized), [normalized]);
  const editLeg = (index: number, key: "distance" | "bearing", value: number) => setLegs((current) => current.map((leg, i) => i === index ? { ...leg, [key]: value } : leg));
  const changeBearingMode = (mode: "wcb" | "qb") => {
    if (mode === bearingMode) return;
    if (mode === "qb") {
      const converted = legs.map((_, index) => {
        const bearing = normalized[index].bearing;
        if (bearing <= 90) return { bearing, quadrant: { ns: "N" as const, ew: "E" as const } };
        if (bearing <= 180) return { bearing: 180 - bearing, quadrant: { ns: "S" as const, ew: "E" as const } };
        if (bearing <= 270) return { bearing: bearing - 180, quadrant: { ns: "S" as const, ew: "W" as const } };
        return { bearing: 360 - bearing, quadrant: { ns: "N" as const, ew: "W" as const } };
      });
      setLegs((current) => current.map((leg, index) => ({ ...leg, bearing: converted[index].bearing })));
      setQuadrants(converted.map((item) => item.quadrant));
    } else {
      setLegs((current) => current.map((leg, index) => ({ ...leg, bearing: normalized[index].bearing })));
    }
    setBearingMode(mode);
  };
  const addLeg = () => { setLegs((current) => [...current, { distance: 0, bearing: 0 }]); setQuadrants((current) => [...current, { ns: "N", ew: "E" }]); };
  const removeLeg = (index: number) => { setLegs((current) => current.filter((_, i) => i !== index)); setQuadrants((current) => current.filter((_, i) => i !== index)); };
  return <div className="module-page">
    <PageIntro eyebrow="CONTROL SURVEY · 03" title="Traverse adjustment" description="Compute latitudes and departures, quantify the closing error, and balance your loop with Bowditch's rule." actions={<span className="live-tag"><span className="online-dot" /> LIVE ADJUSTMENT</span>} />
    <div className="traverse-layout">
      <Panel title="Traverse observations" subtitle="Enter each leg's horizontal distance and bearing" className="traverse-input-panel" action={<div className="mode-toggle"><button className={bearingMode === "wcb" ? "selected" : ""} onClick={() => changeBearingMode("wcb")}>WCB</button><button className={bearingMode === "qb" ? "selected" : ""} onClick={() => changeBearingMode("qb")}>Quadrantal</button></div>}>
        <div className="traverse-table-wrap"><table className="data-table"><thead><tr><th>Leg</th><th>Distance <small>m</small></th><th>Bearing {bearingMode === "wcb" ? <small>WCB · °</small> : <small>Quadrantal</small>}</th><th>Latitude <small>m</small></th><th>Departure <small>m</small></th><th /></tr></thead><tbody>{normalized.map((_, index) => <tr key={index}><td><span className="leg-badge">{index + 1}</span> P{index + 1} → P{index + 2}</td><td><input aria-label={`Leg ${index + 1} distance`} type="number" min="0" step="0.01" value={legs[index].distance} onChange={(event) => editLeg(index, "distance", Number(event.target.value))} /></td><td>{bearingMode === "wcb" ? <div className="bearing-cell"><input aria-label={`Leg ${index + 1} WCB`} type="number" min="0" max="360" step="0.01" value={legs[index].bearing} onChange={(event) => editLeg(index, "bearing", Number(event.target.value))} /><span>°</span></div> : <div className="quadrant-input"><select aria-label={`Leg ${index + 1} north or south`} value={quadrants[index]?.ns} onChange={(event) => setQuadrants((current) => current.map((item, i) => i === index ? { ...item, ns: event.target.value as "N" | "S" } : item))}><option>N</option><option>S</option></select><input aria-label={`Leg ${index + 1} quadrant angle`} type="number" min="0" max="90" value={legs[index].bearing} onChange={(event) => editLeg(index, "bearing", Number(event.target.value))} /><span>°</span><select aria-label={`Leg ${index + 1} east or west`} value={quadrants[index]?.ew} onChange={(event) => setQuadrants((current) => current.map((item, i) => i === index ? { ...item, ew: event.target.value as "E" | "W" } : item))}><option>E</option><option>W</option></select></div>}</td><td className={result.components[index].latitude < 0 ? "negative" : "positive"}>{result.components[index].latitude.toFixed(3)}</td><td className={result.components[index].departure < 0 ? "negative" : "positive"}>{result.components[index].departure.toFixed(3)}</td><td><button className="table-icon" title="Remove leg" onClick={() => removeLeg(index)}><Trash2 size={14} /></button></td></tr>)}</tbody></table></div>
        <button className="button button-quiet" onClick={addLeg}><Plus size={14} /> Add traverse leg</button>
        <div className="adjustment-note"><span className="note-check">✓</span><div><b>Bowditch / compass rule</b><span>Corrections are distributed proportionally by leg length.</span></div></div>
      </Panel>
      <Panel title="Traverse loop" subtitle="Raw observations compared with adjusted coordinates" className="traverse-visual-panel">
        <TraverseCanvas raw={result.raw} adjusted={result.adjusted} />
        <div className="closure-summary"><span className="closure-line" /><div><b>Closing error vector</b><span>ΔN {result.northing.toFixed(3)} m &nbsp;·&nbsp; ΔE {result.easting.toFixed(3)} m</span></div><strong>{result.closingError.toFixed(3)} <small>m</small></strong></div>
      </Panel>
    </div>
    <div className="traverse-metrics"><Metric label="TOTAL TRAVERSE LENGTH" value={result.perimeter.toFixed(2)} unit="m" /><Metric label="CLOSING ERROR" value={result.closingError.toFixed(3)} unit="m" tone={result.closingError < 0.05 ? "green" : "amber"} /><Metric label="RELATIVE PRECISION" value={Number.isFinite(result.precision) ? `1 : ${Math.round(result.precision).toLocaleString()}` : "Perfect closure"} tone="blue" /><Metric label="BALANCED COORDINATES" value={`${Math.max(0, result.adjusted.length - 1)} points`} unit="Bowditch rule" tone="green" /></div>
    <Panel title="Adjusted coordinates" subtitle="Bowditch correction schedule · closure is constrained to the starting point">
      <div className="table-scroll"><table className="data-table coordinate-table"><thead><tr><th>Station</th><th>Raw easting <small>m</small></th><th>Raw northing <small>m</small></th><th>Adjusted easting <small>m</small></th><th>Adjusted northing <small>m</small></th><th>Correction per leg <small>ΔN / ΔE</small></th></tr></thead><tbody>{result.raw.map((point, index) => { const adjusted = result.adjusted[index]; const component = result.components[index]; return <tr key={point.name}><td><b>{point.name}</b></td><td>{point.x.toFixed(3)}</td><td>{point.y.toFixed(3)}</td><td className="adjusted-number">{adjusted.x.toFixed(3)}</td><td className="adjusted-number">{adjusted.y.toFixed(3)}</td><td>{component ? `${(( -result.northing * component.distance) / Math.max(result.perimeter, 1)).toFixed(3)} / ${((-result.easting * component.distance) / Math.max(result.perimeter, 1)).toFixed(3)}` : "—"}</td></tr>; })}</tbody></table></div>
    </Panel>
  </div>;
}
