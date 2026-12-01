import { useCallback } from "react";
import type { TraversePoint } from "../../types/survey";
import CanvasSurface from "../ui/CanvasSurface";

export default function TraverseCanvas({ raw, adjusted }: { raw: TraversePoint[]; adjusted: TraversePoint[] }) {
  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height); ctx.fillStyle = "#fbfcfc"; ctx.fillRect(0, 0, width, height);
    const pad = 35;
    const all = [...raw, ...adjusted];
    if (all.length < 2) return;
    const minX = Math.min(...all.map((p) => p.x)), maxX = Math.max(...all.map((p) => p.x));
    const minY = Math.min(...all.map((p) => p.y)), maxY = Math.max(...all.map((p) => p.y));
    const scale = Math.min((width - pad * 2) / Math.max(1, maxX - minX), (height - pad * 2) / Math.max(1, maxY - minY));
    const cx = width / 2, cy = height / 2;
    const map = (p: TraversePoint) => ({ x: cx + (p.x - (minX + maxX) / 2) * scale, y: cy - (p.y - (minY + maxY) / 2) * scale });
    ctx.strokeStyle = "#eff2f2"; ctx.lineWidth = 1;
    for (let x = 20; x < width; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
    for (let y = 16; y < height; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }
    const drawPath = (points: TraversePoint[], color: string, dash: number[]) => {
      ctx.beginPath(); points.forEach((point, index) => { const p = map(point); if (index === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
      ctx.setLineDash(dash); ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke(); ctx.setLineDash([]);
    };
    drawPath(raw, "#d28a49", [5, 4]); drawPath(adjusted, "#147d73", []);
    raw.forEach((point, index) => {
      const p = map(point); ctx.beginPath(); ctx.arc(p.x, p.y, index === 0 ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#147d73"; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = "#65777b"; ctx.font = "10px Inter, sans-serif"; ctx.fillText(point.name, p.x + 7, p.y - 7);
    });
    const start = map(raw[0]), end = map(raw[raw.length - 1]);
    ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(end.x, end.y); ctx.setLineDash([3, 3]); ctx.strokeStyle = "#d28a49"; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#c17b38"; ctx.font = "10px Inter, sans-serif"; ctx.fillText("Closing error", (start.x + end.x) / 2 + 5, (start.y + end.y) / 2 - 5);
  }, [adjusted, raw]);
  return <div className="traverse-canvas"><CanvasSurface draw={draw} label="Raw traverse loop and Bowditch-adjusted closed polygon" /><div className="canvas-key"><span><i className="line-key raw-key" /> Raw traverse</span><span><i className="line-key adjusted-key" /> Bowditch adjusted</span></div></div>;
}
