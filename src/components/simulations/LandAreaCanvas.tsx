import { useCallback, useMemo, useState } from "react";
import type { Point2D } from "../../types/survey";
import { polygonArea } from "../../utils/areaMath";
import CanvasSurface from "../ui/CanvasSurface";

function areaLeftOf(points: Point2D[], boundary: number) {
  const clipped = points.flatMap((point, index) => {
    const previous = points[(index + points.length - 1) % points.length];
    const inside = point.x <= boundary;
    const previousInside = previous.x <= boundary;
    if (inside === previousInside) return inside ? [point] : [];
    const fraction = (boundary - previous.x) / (point.x - previous.x);
    const intersection = { x: boundary, y: previous.y + (point.y - previous.y) * fraction };
    return inside ? [intersection, point] : [intersection];
  });
  return polygonArea(clipped);
}

export default function LandAreaCanvas({ points, divisions, onPointsChange }: { points: Point2D[]; divisions: number; onPointsChange: (points: Point2D[]) => void }) {
  const [dragging, setDragging] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const layout = useMemo(() => {
    const pad = 42;
    const width = 560;
    const height = 300;
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    const minX = Math.min(...xs, 0), maxX = Math.max(...xs, 1);
    const minY = Math.min(...ys, 0), maxY = Math.max(...ys, 1);
    const scale = Math.min((width - 2 * pad) / Math.max(1, maxX - minX), (height - 2 * pad) / Math.max(1, maxY - minY));
    const left = (width - (maxX - minX) * scale) / 2;
    const top = (height - (maxY - minY) * scale) / 2;
    const toCanvas = (point: Point2D) => ({ x: left + (point.x - minX) * scale, y: height - top - (point.y - minY) * scale });
    const toWorld = (x: number, y: number) => ({ x: minX + (x - left) / scale, y: minY + (height - top - y) / scale });
    return { width, height, toCanvas, toWorld };
  }, [points]);
  const area = polygonArea(points);
  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#fbfcfc"; ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#edf1f1"; ctx.lineWidth = 1;
    for (let x = 20; x < width; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
    for (let y = 16; y < height; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }
    const canvasPoints = points.map(layout.toCanvas);
    if (canvasPoints.length > 0) {
      ctx.beginPath(); ctx.moveTo(canvasPoints[0].x, canvasPoints[0].y);
      canvasPoints.slice(1).forEach(({ x, y }) => ctx.lineTo(x, y));
      ctx.closePath(); ctx.fillStyle = "rgba(20, 125, 115, .12)"; ctx.fill();
      ctx.strokeStyle = "#147d73"; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.moveTo(canvasPoints[0].x, canvasPoints[0].y); canvasPoints.slice(1).forEach(({ x, y }) => ctx.lineTo(x, y)); ctx.closePath(); ctx.clip();
      const minX = Math.min(...points.map((point) => point.x));
      const maxX = Math.max(...points.map((point) => point.x));
      for (let i = 1; i < divisions; i += 1) {
        const target = (area * i) / divisions;
        let low = minX;
        let high = maxX;
        for (let iteration = 0; iteration < 32; iteration += 1) {
          const middle = (low + high) / 2;
          if (areaLeftOf(points, middle) < target) low = middle;
          else high = middle;
        }
        const x = layout.toCanvas({ x: (low + high) / 2, y: 0 }).x;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.setLineDash([5, 5]); ctx.strokeStyle = "#d99b58"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.restore();
      canvasPoints.forEach(({ x, y }, index) => {
        ctx.beginPath(); ctx.arc(x, y, hover === index || dragging === index ? 7 : 5, 0, Math.PI * 2);
        ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#147d73"; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = "#45615f"; ctx.font = "11px Inter, sans-serif"; ctx.fillText(String.fromCharCode(65 + index), x + 8, y - 9);
      });
    }
    ctx.fillStyle = "#66777d"; ctx.font = "11px Inter, sans-serif"; ctx.fillText(`AREA  ${area.toFixed(2)} m²`, 14, 20);
  }, [area, divisions, dragging, hover, layout, points]);
  const pointIndex = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const scaleX = 560 / bounds.width, scaleY = 300 / bounds.height;
    const x = (event.clientX - bounds.left) * scaleX, y = (event.clientY - bounds.top) * scaleY;
    return points.findIndex((point) => { const p = layout.toCanvas(point); return Math.hypot(p.x - x, p.y - y) < 17; });
  };
  const movePoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 560, y = ((event.clientY - bounds.top) / bounds.height) * 300;
    const index = dragging ?? pointIndex(event);
    setHover(index < 0 ? null : index);
    if (dragging !== null) {
      const updated = points.map((point, i) => i === dragging ? layout.toWorld(x, y) : point);
      onPointsChange(updated);
    }
  };
  return <div className={`land-canvas-wrap ${dragging !== null ? "dragging" : ""}`} onPointerUp={() => setDragging(null)}>
    <CanvasSurface draw={draw} label="Interactive land parcel plan. Drag vertices to update the area." onPointerDown={(event) => { const index = pointIndex(event); if (index >= 0) { setDragging(index); event.currentTarget.setPointerCapture(event.pointerId); } }} onPointerMove={movePoint} onPointerUp={() => setDragging(null)} />
    <div className="canvas-help">Drag the parcel corners to reshape the plot</div>
  </div>;
}
