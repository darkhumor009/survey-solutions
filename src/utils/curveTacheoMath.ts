import type { CurveElements } from "../types/survey";

export function calculateCurve(radius: number, intersectionAngle: number): CurveElements {
  const angle = (intersectionAngle * Math.PI) / 180;
  const half = angle / 2;
  return {
    radius,
    intersectionAngle,
    tangent: radius * Math.tan(half),
    length: radius * angle,
    longChord: 2 * radius * Math.sin(half),
    external: radius * (1 / Math.cos(half) - 1),
    middleOrdinate: radius * (1 - Math.cos(half)),
  };
}

export function stadiaDistance(upper: number, lower: number, verticalAngleDegrees = 0, additiveConstant = 0) {
  const intercept = Math.max(0, upper - lower);
  const angle = (verticalAngleDegrees * Math.PI) / 180;
  const horizontal = 100 * intercept * Math.cos(angle) ** 2 + additiveConstant * Math.cos(angle);
  const vertical = 100 * intercept * Math.sin(angle) * Math.cos(angle);
  return { horizontal, vertical };
}

export function chordDeflections(radius: number, curveLength: number, interval: number) {
  if (radius <= 0 || interval <= 0 || curveLength <= 0) return [];
  const count = Math.ceil(curveLength / interval);
  return Array.from({ length: count }, (_, index) => {
    const chord = Math.min(interval, curveLength - index * interval);
    return { chord, deflection: (chord / (2 * radius)) * (180 / Math.PI), cumulative: (((index * interval + chord / 2) / radius) * (180 / Math.PI)) };
  });
}
