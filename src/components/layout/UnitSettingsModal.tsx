import { useState } from "react";
import { X } from "lucide-react";
import { DEFAULT_AREA_FACTORS } from "../../utils/areaMath";

export type UnitFactors = typeof DEFAULT_AREA_FACTORS;

export default function UnitSettingsModal({ value, onClose, onSave }: {
  value: UnitFactors;
  onClose: () => void;
  onSave: (factors: UnitFactors) => void;
}) {
  const [factors, setFactors] = useState(value);
  const valid = Object.values(factors).every((factor) => Number.isFinite(factor) && factor > 0);
  const fields: Array<{ key: keyof UnitFactors; label: string; unit: string }> = [
    { key: "squareFeetPerSquareMeter", label: "Square feet per square meter", unit: "ft² / m²" },
    { key: "squareMetersPerAcre", label: "Square meters per acre", unit: "m² / acre" },
    { key: "squareMetersPerDecimal", label: "Square meters per decimal / shotok", unit: "m² / decimal" },
    { key: "squareMetersPerKatha", label: "Square meters per katha", unit: "m² / katha" },
    { key: "squareMetersPerBigha", label: "Square meters per bigha", unit: "m² / bigha" },
  ];
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="units-title">
        <div className="modal-heading"><div><span className="eyebrow">PREFERENCES</span><h2 id="units-title">Area conversion factors</h2></div><button className="icon-button" onClick={onClose} aria-label="Close settings"><X size={18} /></button></div>
        <p className="modal-description">Local land units vary by region. Set the factors used throughout your area calculations.</p>
        <div className="factor-list">{fields.map((field) => <label className="factor-field" key={field.key}><span>{field.label}<small>{field.unit}</small></span><input type="number" min="0.000001" step="any" value={factors[field.key]} onChange={(event) => setFactors({ ...factors, [field.key]: Number(event.target.value) })} /></label>)}</div>
        {!valid && <p className="validation-message">Conversion factors must be finite values greater than zero.</p>}
        <div className="modal-footer"><button className="button button-quiet" onClick={() => setFactors(DEFAULT_AREA_FACTORS)}>Reset defaults</button><button className="button button-primary" disabled={!valid} onClick={() => { onSave(factors); onClose(); }}>Save factors</button></div>
      </section>
    </div>
  );
}
