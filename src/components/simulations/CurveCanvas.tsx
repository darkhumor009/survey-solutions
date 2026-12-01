import { useCallback } from "react";
import type { CurveElements } from "../../types/survey";
import CanvasSurface from "../ui/CanvasSurface";

export default function CurveCanvas({ curve }: { curve: CurveElements }) {
  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height); ctx.fillStyle = "#fbfcfc"; ctx.fillRect(0, 0, width, height);
    const cx = width * 0.53, base = height * 0.73, scale = Math.min(1.05, width / 620);
    const angle = Math.min(140, Math.max(12, curve.intersectionAngle)) * Math.PI / 180;
    const arm = Math.min(width * 0.38, curve.tangent * 18 * scale);
    const radius = Math.max(65, Math.min(height * 0.92, arm * 1.15));
    const pi = { x: cx, y: base - radius * Math.cos(angle / 2) };
    const pc = { x: cx - arm * Math.sin(angle / 2), y: base + radius * (1 - Math.cos(angle / 2)) * 0.42 };
    const pt = { x: cx + arm * Math.sin(angle / 2), y: pc.y };
    ctx.strokeStyle = "#e9eeee"; ctx.lineWidth = 1;
    for (let y = 30; y < height; y += 26) { ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(width - 20, y); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(Math.max(22, pc.x - arm * 0.6), pc.y + arm * 0.48); ctx.lineTo(pi.x, pi.y); ctx.lineTo(Math.min(width - 22, pt.x + arm * 0.6), pt.y + arm * 0.48);
    ctx.strokeStyle = "#8b9b9d"; ctx.lineWidth = 1.7; ctx.stroke();
    const center = { x: cx, y: pc.y - radius * 0.76 };
    ctx.beginPath(); ctx.arc(center.x, center.y, radius, Math.PI * 0.17, Math.PI * 0.83, false);
    ctx.strokeStyle = "#147d73"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(center.x, center.y); ctx.lineTo(pc.x, pc.y); ctx.moveTo(center.x, center.y); ctx.lineTo(pt.x, pt.y);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#a8b7b7"; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    [pc, pi, pt].forEach((point, index) => {
      ctx.beginPath(); ctx.arc(point.x, point.y, 4, 0, Math.PI * 2); ctx.fillStyle = index === 1 ? "#d28a49" : "#147d73"; ctx.fill();
    });
    ctx.fillStyle = "#415b5d"; ctx.font = "600 11px Inter, sans-serif"; ctx.fillText("PC", pc.x - 19, pc.y + 17); ctx.fillText("PI", pi.x + 8, pi.y - 5); ctx.fillText("PT", pt.x + 8, pt.y + 17);
    ctx.fillStyle = "#859498"; ctx.font = "10px Inter, sans-serif";
    ctx.fillText("Tangent", Math.max(24, pc.x - 78), pc.y - 35); ctx.fillText("Tangent", Math.min(width - 75, pt.x + 25), pt.y - 36);
    ctx.fillStyle = "#147d73"; ctx.fillText(`R = ${curve.radius.toFixed(1)} m`, center.x + 8, center.y + 20);
    ctx.fillStyle = "#66777d"; ctx.fillText(`Δ = ${curve.intersectionAngle.toFixed(1)}°`, cx - 22, height - 12);
  }, [curve]);
  return <CanvasSurface draw={draw} label="Simple circular curve with tangents, PI, PC, PT and radius" />;
}
