import type { Point2D } from "../types/survey";

export const DEFAULT_AREA_FACTORS = {
  squareFeetPerSquareMeter: 10.7639104167,
  squareMetersPerAcre: 4046.8564224,
  squareMetersPerDecimal: 40.468564224,
  squareMetersPerKatha: 66.8902725,
  squareMetersPerBigha: 1337.80545,
};

export function polygonArea(points: Point2D[]): number {
  if (points.length < 3) return 0;
  const sum = points.reduce((total, point, index) => {
    const next = points[(index + 1) % points.length];
    return total + point.x * next.y - next.x * point.y;
  }, 0);
  return Math.abs(sum) / 2;
}

export function heronArea(a: number, b: number, c: number): number {
  if ([a, b, c].some((side) => !Number.isFinite(side) || side <= 0) || a + b <= c || a + c <= b || b + c <= a) return 0;
  const s = (a + b + c) / 2;
  return Math.sqrt(s * (s - a) * (s - b) * (s - c));
}

export function quadrilateralArea(a: number, b: number, c: number, d: number, diagonal: number): number {
  return heronArea(a, b, diagonal) + heronArea(c, d, diagonal);
}

export function chainOffsetArea(offsets: number[], interval: number, method: "trapezoidal" | "simpson" = "trapezoidal"): number {
  if (offsets.length < 2 || interval <= 0) return 0;
  if (method === "simpson" && offsets.length >= 3 && (offsets.length - 1) % 2 === 0) {
    const weighted = offsets[0] + offsets[offsets.length - 1] + offsets.slice(1, -1).reduce((sum, value, index) => sum + value * (index % 2 === 0 ? 4 : 2), 0);
    return (interval * weighted) / 3;
  }
  return offsets.slice(1).reduce((sum, value, index) => sum + ((offsets[index] + value) / 2) * interval, 0);
}

export function convertArea(areaM2: number, factors = DEFAULT_AREA_FACTORS) {
  return {
    m2: areaM2,
    ft2: areaM2 * factors.squareFeetPerSquareMeter,
    acre: areaM2 / factors.squareMetersPerAcre,
    hectare: areaM2 / 10_000,
    decimal: areaM2 / factors.squareMetersPerDecimal,
    katha: areaM2 / factors.squareMetersPerKatha,
    bigha: areaM2 / factors.squareMetersPerBigha,
  };
}
