import { useMemo, useState } from "react";
import { Calculator, Compass, Waves } from "lucide-react";
import { calculateCurve, chordDeflections, stadiaDistance } from "../../utils/curveTacheoMath";
import { Metric, NumberField, PageIntro, Panel } from "../ui/Primitives";
import CurveCanvas from "../simulations/CurveCanvas";

export default function CurveTacheoModule() {
  const [radius, setRadius] = useState(180);
  const [angle, setAngle] = useState(42);
  const [interval, setInterval] = useState(20);
  const [upper, setUpper] = useState(1.845);
  const [central, setCentral] = useState(1.535);
  const [lower, setLower] = useState(1.225);
  const [verticalAngle, setVerticalAngle] = useState(8);
  const [stationRL, setStationRL] = useState(30.5);
  const [instrumentHeight, setInstrumentHeight] = useState(1.45);
  const curve = useMemo(() => calculateCurve(radius, angle), [radius, angle]);
  const stadia = useMemo(() => stadiaDistance(upper, lower, verticalAngle), [upper, lower, verticalAngle]);
  const targetRL = stationRL + instrumentHeight + stadia.vertical - central;
  const deflections = useMemo(() => chordDeflections(radius, curve.length, interval), [radius, curve.length, interval]);
  return <div className="module-page">
    <PageIntro eyebrow="CURVE SETTING OUT · 05" title="Curves & tacheometry" description="Solve stadia observations and circular-curve elements, then inspect chord deflections and setting-out geometry." actions={<span className="live-tag"><span className="online-dot" /> LIVE SOLUTIONS</span>} />
    <div className="curve-layout">
      <Panel title="Circular curve geometry" subtitle="Simple circular curve · metric units" className="curve-geometry-panel" action={<span className="curve-type"><Waves size={14} /> SIMPLE CURVE</span>}>
        <div className="curve-inputs"><NumberField label="Radius (R)" value={radius} suffix="m" min={0.1} onChange={(value) => setRadius(Number(value))} /><NumberField label="Intersection angle (Δ)" value={angle} suffix="°" min={0.1} max={179.9} onChange={(value) => setAngle(Number(value))} /><NumberField label="Standard chord" value={interval} suffix="m" min={0.1} onChange={(value) => setInterval(Number(value))} /></div>
        <div className="curve-canvas-shell"><CurveCanvas curve={curve} /></div>
        <div className="curve-element-grid">{[{ label: "Tangent length", key: "tangent", unit: "T · m" }, { label: "Curve length", key: "length", unit: "L · m" }, { label: "Long chord", key: "longChord", unit: "LC · m" }, { label: "External distance", key: "external", unit: "E · m" }, { label: "Middle ordinate", key: "middleOrdinate", unit: "M · m" }].map((item) => <div className="curve-element" key={item.key}><span>{item.label}</span><b>{curve[item.key as keyof typeof curve].toFixed(3)} <small>{item.unit.split("·")[1]}</small></b><small>{item.unit.split("·")[0]}</small></div>)}</div>
      </Panel>
      <Panel title="Stadia observation" subtitle="Horizontal distance and target reduced level" className="stadia-panel" action={<span className="curve-type"><Compass size={14} /> TACHEOMETRY</span>}>
        <div className="stadia-diagram"><div className="telescope"><span className="telescope-lens" /><span className="sightline" /><span className="staff-rod"><i /><i /><i /></span></div><div className="stadia-labels"><span>Upper hair</span><span>Central hair</span><span>Lower hair</span></div></div>
        <div className="stadia-inputs">
          <NumberField label="Upper hair reading" value={upper} suffix="m" onChange={(value) => setUpper(Number(value))} />
          <NumberField label="Central hair reading" value={central} suffix="m" onChange={(value) => setCentral(Number(value))} />
          <NumberField label="Lower hair reading" value={lower} suffix="m" onChange={(value) => setLower(Number(value))} />
          <NumberField label="Vertical angle" value={verticalAngle} suffix="°" onChange={(value) => setVerticalAngle(Number(value))} />
          <NumberField label="Station RL" value={stationRL} suffix="m" onChange={(value) => setStationRL(Number(value))} />
          <NumberField label="Instrument height" value={instrumentHeight} suffix="m" onChange={(value) => setInstrumentHeight(Number(value))} />
        </div>
        <div className="stadia-result"><div><span>Horizontal distance</span><b>{stadia.horizontal.toFixed(3)} <small>m</small></b></div><div><span>Target reduced level</span><b>{targetRL.toFixed(3)} <small>m</small></b></div></div>
        <div className="stadia-formula"><Calculator size={14} /><span>D = 100s cos²θ &nbsp;·&nbsp; V = 100s sinθ cosθ</span></div>
      </Panel>
    </div>
    <Panel title="Chord deflection schedule" subtitle="Incremental deflection angles from the tangent at PC" action={<span className="section-count">{deflections.length} chords · total {curve.length.toFixed(2)} m</span>}>
      <div className="table-scroll"><table className="data-table deflection-table"><thead><tr><th>Point</th><th>Chord <small>m</small></th><th>Incremental deflection <small>° ′ ″</small></th><th>Cumulative deflection <small>°</small></th><th>Chainage from PC <small>m</small></th></tr></thead><tbody>{deflections.map((row, index) => <tr key={index}><td><span className="leg-badge">{index + 1}</span> P{index + 1}</td><td>{row.chord.toFixed(3)}</td><td>{`${Math.floor(row.deflection)}° ${(row.deflection % 1 * 60).toFixed(2)}′`}</td><td className="adjusted-number">{row.cumulative.toFixed(4)}°</td><td>{Math.min(curve.length, (index + 1) * interval).toFixed(3)}</td></tr>)}</tbody></table></div>
    </Panel>
    <div className="curve-metrics"><Metric label="TANGENT LENGTH · T" value={curve.tangent.toFixed(3)} unit="m" tone="blue" /><Metric label="TOTAL CURVE LENGTH · L" value={curve.length.toFixed(3)} unit="m" tone="green" /><Metric label="LONG CHORD · LC" value={curve.longChord.toFixed(3)} unit="m" /><Metric label="STADIA DISTANCE" value={stadia.horizontal.toFixed(3)} unit="m" tone="amber" /></div>
  </div>;
}
