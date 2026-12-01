import { useMemo, useState } from "react";
import { ArrowDownUp, Plus, Trash2 } from "lucide-react";
import type { AreaUnit, Point2D } from "../../types/survey";
import { chainOffsetArea, convertArea, heronArea, polygonArea, quadrilateralArea } from "../../utils/areaMath";
import type { UnitFactors } from "../layout/UnitSettingsModal";
import { Metric, NumberField, PageIntro, Panel } from "../ui/Primitives";
import LandAreaCanvas from "../simulations/LandAreaCanvas";

const initialPoints: Point2D[] = [{ x: 0, y: 0 }, { x: 58, y: 2 }, { x: 52, y: 31 }, { x: 8, y: 25 }];
const unitLabels: Record<AreaUnit, { name: string; short: string }> = {
  m2: { name: "Square meters", short: "m²" }, ft2: { name: "Square feet", short: "ft²" }, acre: { name: "Acres", short: "ac" },
  hectare: { name: "Hectares", short: "ha" }, decimal: { name: "Shotok / decimal", short: "dec" }, katha: { name: "Katha", short: "katha" }, bigha: { name: "Bigha", short: "bigha" },
};

export default function LandAreaModule({ factors }: { factors: UnitFactors }) {
  const [mode, setMode] = useState<"plot" | "triangle" | "quadrilateral" | "offset">("plot");
  const [points, setPoints] = useState(initialPoints);
  const [divisions, setDivisions] = useState(3);
  const [sides, setSides] = useState([58, 31, 45, 28, 55]);
  const [offsets, setOffsets] = useState([0, 8.5, 12, 9.5, 0]);
  const [interval, setInterval] = useState(15);
  const [offsetMethod, setOffsetMethod] = useState<"trapezoidal" | "simpson">("trapezoidal");
  const areaM2 = useMemo(() => {
    if (mode === "triangle") return heronArea(sides[0], sides[1], sides[2]);
    if (mode === "quadrilateral") return quadrilateralArea(sides[0], sides[1], sides[2], sides[3], sides[4]);
    if (mode === "offset") return chainOffsetArea(offsets, interval, offsetMethod);
    return polygonArea(points);
  }, [mode, sides, offsets, interval, offsetMethod, points]);
  const areas = convertArea(areaM2, factors);
  const perimeter = mode === "triangle"
    ? sides[0] + sides[1] + sides[2]
    : mode === "quadrilateral"
      ? sides[0] + sides[1] + sides[2] + sides[3]
      : mode === "offset"
        ? Math.max(0, offsets.length - 1) * interval
        : points.reduce((sum, point, index) => { const next = points[(index + 1) % points.length]; return sum + Math.hypot(next.x - point.x, next.y - point.y); }, 0);
  return <div className="module-page">
    <PageIntro eyebrow="LAND MEASUREMENT · 02" title="Land area & plot division" description="Measure a parcel from coordinates, sides or chain offsets, then convert it to local land units." actions={<span className="live-tag"><span className="online-dot" /> LIVE AREA</span>} />
    <div className="area-layout">
      <div className="area-main-column">
        <Panel title={mode === "plot" ? "Parcel plan" : "Coordinate sketch"} subtitle={mode === "plot" ? "Drag vertices to edit the boundary" : "Coordinate sketch is independent of the selected side / offset method"} action={mode === "plot" ? <div className="division-control"><span>Equal parts</span><select value={divisions} onChange={(event) => setDivisions(Number(event.target.value))}>{[2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></div> : null}>
          <LandAreaCanvas points={points} divisions={mode === "plot" ? divisions : 1} onPointsChange={setPoints} />
          <div className="plot-footer"><span><i className="plot-dot" /> Parcel boundary</span>{mode === "plot" && <span><i className="division-dash" /> {divisions} equal-area preview</span>}<span className="plot-unit">Dimensions in metres</span></div>
        </Panel>
        <Panel title="Calculation method" subtitle="Choose the survey data available for this parcel">
          <div className="method-tabs">{(["plot", "triangle", "quadrilateral", "offset"] as const).map((value) => <button key={value} className={mode === value ? "selected" : ""} onClick={() => setMode(value)}>{value === "plot" ? "Coordinates" : value === "offset" ? "Chain & offset" : value === "quadrilateral" ? "Quadrilateral" : "Triangle"}</button>)}</div>
          {mode === "triangle" && <div className="input-grid three-col">{[0, 1, 2].map((index) => <NumberField key={index} label={`Side ${String.fromCharCode(65 + index)}`} suffix="m" min={0} value={sides[index]} onChange={(value) => setSides((current) => current.map((item, i) => i === index ? Number(value) : item))} />)}</div>}
          {mode === "quadrilateral" && <div className="input-grid three-col">{["Side AB", "Side BC", "Side CD", "Side DA", "Diagonal AC"].map((label, index) => <NumberField key={label} label={label} suffix="m" min={0} value={sides[index]} onChange={(value) => setSides((current) => current.map((item, i) => i === index ? Number(value) : item))} />)}</div>}
          {mode === "offset" && <div className="offset-editor"><div className="inline-fields"><NumberField label="Chain interval" value={interval} suffix="m" min={0} onChange={(value) => setInterval(Number(value))} /><label className="number-field"><span>Area rule</span><select className="select-field" value={offsetMethod} onChange={(event) => setOffsetMethod(event.target.value as "trapezoidal" | "simpson")}><option value="trapezoidal">Trapezoidal</option><option value="simpson">Simpson’s 1/3</option></select></label></div><div className="offset-list">{offsets.map((offset, index) => <label key={index} className="offset-cell"><span>Ch. {index * interval}</span><input aria-label={`Offset at chainage ${index * interval}`} type="number" step="0.1" value={offset} onChange={(event) => setOffsets((current) => current.map((item, i) => i === index ? Number(event.target.value) : item))} /><button title="Remove offset" onClick={() => setOffsets((current) => current.filter((_, i) => i !== index))}><Trash2 size={13} /></button></label>)}</div><button className="button button-quiet" onClick={() => setOffsets((current) => [...current, 0])}><Plus size={14} /> Add offset</button></div>}
          {mode === "plot" && <div className="coordinate-note"><ArrowDownUp size={15} /> Polygon area by the coordinate / Shoelace formula. Drag the vertices above or change the values below.</div>}
          {mode === "plot" && <div className="coordinate-list">{points.map((point, index) => <div className="coord-row" key={index}><span className="coord-label">{String.fromCharCode(65 + index)}</span><NumberField label="Easting (m)" value={point.x} onChange={(value) => setPoints((current) => current.map((p, i) => i === index ? { ...p, x: Number(value) } : p))} /><NumberField label="Northing (m)" value={point.y} onChange={(value) => setPoints((current) => current.map((p, i) => i === index ? { ...p, y: Number(value) } : p))} /><button className="icon-button" aria-label={`Delete vertex ${index + 1}`} onClick={() => setPoints((current) => current.length > 3 ? current.filter((_, i) => i !== index) : current)}><Trash2 size={14} /></button></div>)}<button className="button button-quiet" onClick={() => setPoints((current) => [...current, { x: 25 + current.length * 3, y: 12 + current.length * 2 }])}><Plus size={14} /> Add vertex</button></div>}
        </Panel>
      </div>
      <aside className="area-summary">
        <div className="area-total-card"><span>CALCULATED AREA</span><strong>{areaM2.toLocaleString("en-US", { maximumFractionDigits: 2 })}</strong><small>square metres</small><div className="area-total-rule" /><div className="summary-mini"><span>{mode === "offset" ? "Surveyed chain length" : "Parcel perimeter"}</span><b>{perimeter.toFixed(2)} m</b></div></div>
        <Panel title="Unit conversions" subtitle="Regional factors applied instantly" className="conversion-panel">
          <div className="conversion-list">{(Object.keys(unitLabels) as AreaUnit[]).map((unit) => <div className={`conversion-row ${unit === "decimal" ? "featured" : ""}`} key={`${unit}-${areas[unit]}`}><span><b>{unitLabels[unit].short}</b><small>{unitLabels[unit].name}</small></span><strong className="calculation-updated">{areas[unit].toLocaleString("en-US", { maximumFractionDigits: 3 })}</strong></div>)}</div>
          <div className="conversion-footnote">Customize katha, bigha and decimal factors from Unit settings.</div>
        </Panel>
        {mode === "plot" && <div className="division-card"><div className="division-card-icon"><ArrowDownUp size={17} /></div><div><b>Equal-area plot division</b><span>{divisions} portions · {(areaM2 / divisions).toFixed(2)} m² each</span></div></div>}
      </aside>
    </div>
    <div className="area-metric-strip"><Metric label="AREA IN ACRES" value={areas.acre.toFixed(4)} unit="acres" tone="blue" /><Metric label="AREA IN SHOTOK" value={areas.decimal.toFixed(2)} unit="decimals" tone="green" /><Metric label="AREA IN KATHA" value={areas.katha.toFixed(2)} unit="katha" /><Metric label="AREA IN BIGHA" value={areas.bigha.toFixed(3)} unit="bigha" /></div>
  </div>;
}
