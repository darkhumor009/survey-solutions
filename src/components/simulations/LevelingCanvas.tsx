import { useCallback, useMemo, useState } from "react";
import type { LevelingResult } from "../../types/survey";
import type { PointerEvent } from "react";
import CanvasSurface from "../ui/CanvasSurface";

export default function LevelingCanvas({ result, exaggeration }: { result: LevelingResult; exaggeration: number }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [hoverPosition, setHoverPosition] = useState<{ x: number; y: number } | null>(null);
  const points = useMemo(() => result.rows.filter((row) => row.rl !== null), [result.rows]);
  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#fbfcfc";
    ctx.fillRect(0, 0, width, height);
    const pad = { left: 48, right: 24, top: 24, bottom: 34 };
    const chartW = Math.max(1, width - pad.left - pad.right);
    const chartH = Math.max(1, height - pad.top - pad.bottom);
    const elevations = points.map((point) => point.rl as number);
    if (elevations.length === 0) {
      ctx.fillStyle = "#77848b";
      ctx.font = "13px Inter, sans-serif";
      ctx.fillText("Enter a benchmark RL and staff readings to draw the profile.", 20, height / 2);
      return;
    }
    const low = Math.min(...elevations);
    const high = Math.max(...elevations);
    const spread = Math.max(high - low, 0.6);
    const center = (high + low) / 2;
    const range = (spread / exaggeration) * 2.2;
    const minRL = center - range / 2;
    const maxRL = center + range / 2;
    const distances = points.map((point, index) => point.distance ?? index * 15);
    const minDistance = Math.min(...distances);
    const maxDistance = Math.max(...distances);
    const xFor = (index: number) => pad.left + (maxDistance === minDistance ? index / Math.max(points.length - 1, 1) : ((distances[index] - minDistance) / (maxDistance - minDistance))) * chartW;
    const yFor = (rl: number) => pad.top + ((maxRL - rl) / (maxRL - minRL)) * chartH;
    ctx.strokeStyle = "#e9eeef";
    ctx.lineWidth = 1;
    ctx.font = "10px Inter, sans-serif";
    for (let i = 0; i <= 4; i += 1) {
      const y = pad.top + (chartH * i) / 4;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(width - pad.right, y); ctx.stroke();
      const rl = maxRL - ((maxRL - minRL) * i) / 4;
      ctx.fillStyle = "#8a989d"; ctx.fillText(rl.toFixed(2), 5, y + 3);
    }
    for (let i = 0; i < points.length; i += 1) {
      const x = xFor(i);
      ctx.beginPath(); ctx.moveTo(x, pad.top); ctx.lineTo(x, height - pad.bottom);
      ctx.strokeStyle = "#f0f3f4"; ctx.stroke();
      ctx.fillStyle = "#8a989d"; ctx.fillText(`${distances[i]}m`, x - 10, height - 11);
    }
    const canvasPoints = points.map((point, index) => ({ x: xFor(index), y: yFor(point.rl as number), point }));
    ctx.beginPath();
    canvasPoints.forEach(({ x, y }, index) => index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.strokeStyle = "#147d73"; ctx.lineWidth = 2.5; ctx.stroke();
    canvasPoints.forEach(({ x, y, point }, index) => {
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = point.remarks.toLowerCase().includes("cp") ? "#db8b43" : "#147d73"; ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
      if (hoverIndex === index) {
        ctx.beginPath(); ctx.moveTo(x, pad.top); ctx.lineTo(x, height - pad.bottom);
        ctx.setLineDash([4, 4]); ctx.strokeStyle = "#96aaa8"; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
      }
    });
    result.rows.forEach((row) => {
      const index = points.findIndex((point) => point.id === row.id);
      if (index < 0 || row.rl === null) return;
      const x = xFor(index);
      const reading = row.bs ?? row.is ?? row.fs;
      if (reading === null) return;
      const rodTop = yFor(Math.min(maxRL, row.rl + reading));
      ctx.beginPath(); ctx.moveTo(x, yFor(row.rl)); ctx.lineTo(x, rodTop);
      ctx.strokeStyle = row.fs !== null ? "#d28a49" : "#7c9fa1"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad.left, yFor(Math.min(maxRL, row.hi ?? row.rl + reading))); ctx.lineTo(x, rodTop);
      ctx.setLineDash([3, 5]); ctx.strokeStyle = "#a9b8b8"; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    });
  }, [exaggeration, hoverIndex, points, result.rows]);
  const handleMove = useCallback((event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - bounds.left - 48) / Math.max(1, bounds.width - 72)));
    setHoverIndex(points.length ? Math.round(ratio * (points.length - 1)) : null);
    setHoverPosition({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
  }, [points.length]);
  const hovered = hoverIndex === null ? null : points[hoverIndex];
  return <div className="leveling-plot">
    <div className="profile-canvas-wrap">
      <CanvasSurface draw={draw} label="Leveling elevation profile with staff readings and sight lines" onPointerMove={handleMove} onPointerLeave={() => { setHoverIndex(null); setHoverPosition(null); }} />
      {hovered && hoverPosition && <div className="profile-tooltip" style={{ left: Math.max(8, Math.min(hoverPosition.x + 12, 270)), top: Math.max(6, Math.min(hoverPosition.y - 44, 142)) }}>
        <b>{hovered.station}{hovered.remarks.toLowerCase().includes("cp") ? " · Change point" : ""}</b><span>RL {hovered.rl?.toFixed(3)} m · Ch. {hovered.distance ?? "—"} m</span><small>{hovered.remarks || "Survey station"}</small>
      </div>}
    </div>
    <div className="plot-legend"><span><i className="legend-line" /> RL profile</span><span><i className="legend-dot cp-dot" /> Change point</span><span><i className="legend-dash" /> Line of sight</span><span className="legend-hint">{hovered ? `${hovered.station} · RL ${hovered.rl?.toFixed(3)} m` : "Hover over the profile for readings"}</span></div>
  </div>;
}
