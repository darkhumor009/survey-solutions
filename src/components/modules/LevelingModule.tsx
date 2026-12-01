import { useMemo, useState } from "react";
import { Check, ChevronDown, CirclePlus, Download, FileSpreadsheet, Plus, Printer, RotateCcw, Trash2 } from "lucide-react";
import type { LevelingRow } from "../../types/survey";
import { calculateLeveling, makeLevelingRow } from "../../utils/levelingMath";
import { downloadCSV, levelingCSV } from "../../utils/exportUtils";
import { PageIntro, Panel } from "../ui/Primitives";
import LevelingCanvas from "../simulations/LevelingCanvas";

const sampleRows: LevelingRow[] = [
  { id: "s1", station: "1st", bs: 1.235, is: null, fs: null, distance: 0, remarks: "BM (RL = 30.500)" },
  { id: "s2", station: "2nd", bs: null, is: 1.860, fs: null, distance: 15, remarks: "Station-1" },
  { id: "s3", station: "3rd", bs: null, is: null, fs: 2.175, distance: 30, remarks: "CP-1" },
  { id: "s4", station: "4th", bs: 0.945, is: null, fs: null, distance: 30, remarks: "CP-1" },
  { id: "s5", station: "5th", bs: null, is: 1.235, fs: null, distance: 45, remarks: "Station-2" },
  { id: "s6", station: "6th", bs: null, is: null, fs: 1.805, distance: 60, remarks: "Station-3" },
];

function fmt(value: number | null, digits = 3) {
  return value === null ? "—" : value.toFixed(digits);
}

export default function LevelingModule() {
  const [rows, setRows] = useState<LevelingRow[]>(sampleRows);
  const [initialRL, setInitialRL] = useState<number | "">("");
  const [showHI, setShowHI] = useState(false);
  const [exaggeration, setExaggeration] = useState(4);
  const result = useMemo(() => calculateLeveling(rows, initialRL === "" ? null : initialRL), [rows, initialRL]);
  const updateRow = (id: string, key: keyof LevelingRow, value: string) => {
    const parsed: string | number | null = key === "remarks" || key === "station" ? value : value === "" ? null : Number(value);
    setRows((current) => current.map((row) => row.id === id ? { ...row, [key]: parsed } : row));
  };
  const addRow = (position = rows.length, overrides: Partial<LevelingRow> = {}) => {
    setRows((current) => [...current.slice(0, position), makeLevelingRow(position, overrides), ...current.slice(position)].map((row, index) => ({ ...row, station: `${index + 1}${index === 0 ? "st" : index === 1 ? "nd" : index === 2 ? "rd" : "th"}` })));
  };
  const insertCP = () => {
    const n = rows.length;
    setRows((current) => [...current, makeLevelingRow(n, { remarks: "CP — FS" }), makeLevelingRow(n + 1, { remarks: "CP — BS", distance: current.at(-1)?.distance ?? 0 })]);
  };
  const loadSample = () => { setRows(sampleRows); setInitialRL(""); };
  return <div className="module-page">
    <PageIntro eyebrow="FIELD BOOK · 01" title="Leveling & reduced levels" description="A digital leveling book with instant RL calculations, arithmetic checks and a live elevation profile." actions={<><button className="button button-outline" onClick={loadSample}><RotateCcw size={15} /> Load sample</button><button className="button button-primary" onClick={() => { window.print(); }}><Printer size={15} /> Print</button></>} />
    <div className="leveling-toolbar">
      <label className="benchmark-input"><span>INITIAL BENCHMARK RL</span><div><input type="number" step="0.001" value={initialRL} onChange={(event) => setInitialRL(event.target.value === "" ? "" : Number(event.target.value))} /><small>m</small></div></label>
      <div className="toolbar-divider" />
      <label className="toggle-label"><input type="checkbox" checked={showHI} onChange={(event) => setShowHI(event.target.checked)} /><span className="toggle-ui" /><span>Show HI column</span></label>
      <div className="toolbar-spacer" />
      <span className="auto-save"><span className="online-dot" /> Calculating live</span>
    </div>
    <Panel title="Level book" subtitle="Enter staff readings row by row. CP points share one RL across instrument setups." className="level-book-panel" action={<div className="panel-inline-actions"><button className="icon-button" title="Export field book as CSV" onClick={() => downloadCSV("leveling-field-book.csv", levelingCSV(result))}><Download size={16} /></button><button className="icon-button" title="Print field book" onClick={() => window.print()}><Printer size={16} /></button></div>}>
      <div className="table-scroll"><table className="field-table">
        <thead><tr><th className="col-station">Station<span lang="bn">স্টেশন</span></th><th>Back Sight<span lang="bn">BS · পশ্চাৎ পাঠ</span></th><th>Intermediate Sight<span lang="bn">IS · মধ্যবর্তী পাঠ</span></th><th>Fore Sight<span lang="bn">FS · অগ্র পাঠ</span></th><th>Rise<span lang="bn">উঁচু</span></th><th>Fall<span lang="bn">নিচু</span></th><th className="col-rl">Reduced Level<span lang="bn">RL · আর.এল</span></th>{showHI && <th>Height of Instrument<span>HI</span></th>}<th>Distance<span>Chainage · m</span></th><th className="col-remarks">Remarks<span lang="bn">মন্তব্য</span></th><th aria-label="Row actions" /></tr></thead>
        <tbody>{result.rows.map((row, index) => <tr key={row.id} className={row.remarks.toLowerCase().includes("cp") ? "cp-row" : ""}>
          <td className="station-cell"><span className="station-number">{String(index + 1).padStart(2, "0")}</span><input aria-label={`Station ${index + 1}`} value={row.station} onChange={(event) => updateRow(row.id, "station", event.target.value)} /></td>
          {(["bs", "is", "fs"] as const).map((key) => <td key={key}><input className="cell-input numeric" aria-label={`${key.toUpperCase()} reading, ${row.station}`} type="number" min="0" step="0.001" placeholder="—" value={row[key] ?? ""} onChange={(event) => updateRow(row.id, key, event.target.value)} /></td>)}
          <td key={`${row.id}-rise-${row.rise}`} className={`calculated calculation-updated ${row.rise !== null ? "rise-value" : ""}`}>{fmt(row.rise)}</td><td key={`${row.id}-fall-${row.fall}`} className={`calculated calculation-updated ${row.fall !== null ? "fall-value" : ""}`}>{fmt(row.fall)}</td>
          <td key={`${row.id}-rl-${row.rl}`} className="calculated rl-value">{fmt(row.rl)}</td>{showHI && <td key={`${row.id}-hi-${row.hi}`} className="calculated">{fmt(row.hi)}</td>}
          <td><input className="cell-input numeric distance-input" aria-label={`Distance at ${row.station}`} type="number" min="0" step="0.1" placeholder="—" value={row.distance ?? ""} onChange={(event) => updateRow(row.id, "distance", event.target.value)} /></td>
          <td><input className="cell-input remarks-input" aria-label={`Remarks at ${row.station}`} placeholder="Add note or BM RL…" value={row.remarks} onChange={(event) => updateRow(row.id, "remarks", event.target.value)} /></td>
          <td className="row-actions"><button aria-label={`Insert row after ${row.station}`} title="Insert row after" onClick={() => addRow(index + 1)}><Plus size={14} /></button><button aria-label={`Delete ${row.station}`} title="Delete row" onClick={() => setRows((current) => current.filter((item) => item.id !== row.id))}><Trash2 size={14} /></button></td>
        </tr>)}</tbody>
      </table></div>
      <div className="table-actions"><button className="button button-quiet" onClick={() => addRow()}><CirclePlus size={15} /> Add row</button><button className="button button-quiet" onClick={insertCP}><Plus size={15} /> Insert change point</button><div className="table-action-spacer" /><button className="button button-quiet danger-text" onClick={() => { setRows([]); setInitialRL(""); }}><Trash2 size={14} /> Clear all</button></div>
      <div className="arithmetic-check">
        <div className="check-title"><div className="check-icon"><FileSpreadsheet size={16} /></div><div><b>Arithmetic check</b><span lang="bn">গাণিতিক নিরীক্ষা</span></div><div className={`balance-badge ${result.balanced ? "balanced" : "unbalanced"}`}>{result.balanced ? <><Check size={13} /> Check passed · <span lang="bn">ঠিক আছে</span></> : <><span className="badge-dot" /> {result.rlDifference === null ? "Enter readings to check" : <>Mismatch · <span lang="bn">যাচাই করুন</span></>}</>}</div></div>
        <div className="check-metrics">
          <div className="check-metric"><span>ΣBS − ΣFS</span><b key={result.bsFsDifference} className="calculation-updated">{result.bsFsDifference.toFixed(3)} <small>m</small></b><small>ΣBS {result.sumBS.toFixed(3)} − ΣFS {result.sumFS.toFixed(3)}</small></div>
          <div className="check-metric"><span>ΣRise − ΣFall</span><b key={result.riseFallDifference} className="calculation-updated">{result.riseFallDifference.toFixed(3)} <small>m</small></b><small>ΣRise {result.sumRise.toFixed(3)} − ΣFall {result.sumFall.toFixed(3)}</small></div>
          <div className="check-metric"><span>Last RL − First RL</span><b key={result.rlDifference} className="calculation-updated">{fmt(result.rlDifference)} <small>m</small></b><small>{fmt(result.lastRL)} − {fmt(result.firstRL)}</small></div>
        </div>
      </div>
    </Panel>
    <Panel title="Elevation profile" subtitle="Line of sight, staff positions and reduced levels · hover to inspect" className="profile-panel" action={<label className="exaggeration-select">Vertical exaggeration <select value={exaggeration} onChange={(event) => setExaggeration(Number(event.target.value))}>{[1, 2, 4, 6, 8, 10].map((x) => <option value={x} key={x}>{x}×</option>)}</select><ChevronDown size={13} /></label>}>
      <LevelingCanvas result={result} exaggeration={exaggeration} />
    </Panel>
  </div>;
}
