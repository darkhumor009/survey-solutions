import { useCallback } from "react";
import type { EarthworkSection } from "../../types/survey";
import { crossSectionArea } from "../../utils/earthworkMath";
import CanvasSurface from "../ui/CanvasSurface";

export default function EarthworkCanvas({ section }: { section: EarthworkSection }) {
  const { cut, fill, depth } = crossSectionArea(section);
  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height); ctx.fillStyle = "#fbfcfc"; ctx.fillRect(0, 0, width, height);
    const cx = width / 2, base = height * 0.68, scaleX = Math.min(20, (width - 100) / Math.max(section.width + Math.abs(depth) * section.sideSlope * 2, 1)), scaleY = 26;
    const half = section.width / 2;
    const groundY = base - depth * scaleY;
    const xLeft = cx - half * scaleX, xRight = cx + half * scaleX;
    const sideX = Math.abs(depth) * section.sideSlope * scaleX;
    const leftOuter = xLeft - sideX, rightOuter = xRight + sideX;
    ctx.strokeStyle = "#e7ecec"; ctx.lineWidth = 1;
    for (let y = 30; y < height; y += 25) { ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(width - 24, y); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(24, base); ctx.lineTo(width - 24, base); ctx.strokeStyle = "#ccd6d7"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(leftOuter, groundY); ctx.lineTo(xLeft, base); ctx.lineTo(xRight, base); ctx.lineTo(rightOuter, groundY);
    ctx.closePath(); ctx.fillStyle = depth >= 0 ? "rgba(224, 142, 79, .24)" : "rgba(68, 153, 135, .22)"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(24, groundY); ctx.lineTo(leftOuter, groundY); ctx.lineTo(xLeft, base); ctx.lineTo(xRight, base); ctx.lineTo(rightOuter, groundY); ctx.lineTo(width - 24, groundY);
    ctx.strokeStyle = "#546c6d"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xLeft, base); ctx.lineTo(xRight, base); ctx.strokeStyle = "#147d73"; ctx.lineWidth = 3; ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(24, base); ctx.lineTo(width - 24, base); ctx.strokeStyle = "#a9b5b6"; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#52676a"; ctx.font = "11px Inter, sans-serif";
    ctx.fillText(`Ground RL ${section.groundRL.toFixed(2)} m`, 28, Math.max(19, groundY - 9));
    ctx.fillText(`Formation RL ${section.formationRL.toFixed(2)} m`, 28, Math.min(height - 12, base + 19));
    ctx.fillText(`${section.width.toFixed(1)} m formation width`, cx - 52, base + 37);
    ctx.fillStyle = depth >= 0 ? "#b36d34" : "#21816e"; ctx.font = "600 12px Inter, sans-serif";
    ctx.fillText(`${depth >= 0 ? "CUT" : "FILL"}  ${Math.abs(depth).toFixed(2)} m`, width - 95, 25);
    ctx.fillStyle = "#758589"; ctx.font = "10px Inter, sans-serif"; ctx.fillText(`Cut ${cut.toFixed(2)} m² · Fill ${fill.toFixed(2)} m²`, width - 170, height - 14);
  }, [cut, depth, fill, section]);
  return <CanvasSurface draw={draw} label={`Earthwork cross section at chainage ${section.chainage}, showing ground and formation levels`} />;
}
