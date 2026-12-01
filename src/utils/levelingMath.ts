import type { LevelingResult, LevelingRow } from "../types/survey";

const TOLERANCE = 0.02;

export function parseBenchmarkRL(remarks: string): number | null {
  const match = remarks.match(/\bBM\b.*?\bRL\s*=?\s*(-?\d+(?:\.\d+)?)/i)
    ?? remarks.match(/\bRL\s*=\s*(-?\d+(?:\.\d+)?)/i);
  return match ? Number(match[1]) : null;
}

export function calculateLeveling(rows: LevelingRow[], initialRL?: number | null): LevelingResult {
  const benchmark = initialRL ?? rows.map((row) => parseBenchmarkRL(row.remarks)).find((value) => value !== null) ?? null;
  let hi: number | null = null;
  let previousRL: number | null = null;
  let previousPointReading: number | null = null;
  const calculated = rows.map((row) => {
    let rl: number | null = null;
    let rise: number | null = null;
    let fall: number | null = null;
    let rowHI: number | null = hi;
    if (row.bs !== null) {
      rl = previousRL ?? benchmark;
      if (rl !== null) hi = rl + row.bs;
      rowHI = hi;
      previousPointReading = row.bs;
    } else {
      const reading = row.fs ?? row.is;
      if (reading !== null && hi !== null) {
        rl = hi - reading;
        rowHI = hi;
        if (previousPointReading !== null) {
          const change = previousPointReading - reading;
          if (change > 0) rise = change;
          if (change < 0) fall = -change;
        }
        previousPointReading = reading;
      }
    }
    if (rl !== null) previousRL = rl;
    if (row.fs !== null) {
      hi = null;
      previousPointReading = null;
    }
    return { ...row, rise, fall, rl, hi: rowHI };
  });
  const sumBS = rows.reduce((sum, row) => sum + (row.bs ?? 0), 0);
  const sumFS = rows.reduce((sum, row) => sum + (row.fs ?? 0), 0);
  const sumRise = calculated.reduce((sum, row) => sum + (row.rise ?? 0), 0);
  const sumFall = calculated.reduce((sum, row) => sum + (row.fall ?? 0), 0);
  const firstRL = calculated.find((row) => row.rl !== null)?.rl ?? null;
  const lastRL = [...calculated].reverse().find((row) => row.rl !== null)?.rl ?? null;
  const rlDifference = firstRL !== null && lastRL !== null ? lastRL - firstRL : null;
  const bsFsDifference = sumBS - sumFS;
  const riseFallDifference = sumRise - sumFall;
  const balanced = rlDifference !== null
    && Math.abs(bsFsDifference - rlDifference) <= TOLERANCE
    && Math.abs(riseFallDifference - rlDifference) <= TOLERANCE;
  return { rows: calculated, sumBS, sumFS, sumRise, sumFall, bsFsDifference, riseFallDifference, rlDifference, balanced, firstRL, lastRL };
}

export function makeLevelingRow(index: number, overrides: Partial<LevelingRow> = {}): LevelingRow {
  return {
    id: crypto.randomUUID(),
    station: `${index + 1}${index === 0 ? "st" : index === 1 ? "nd" : index === 2 ? "rd" : "th"}`,
    bs: null,
    is: null,
    fs: null,
    distance: index * 15,
    remarks: "",
    ...overrides,
  };
}
