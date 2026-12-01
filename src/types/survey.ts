export type SurveyModule = "leveling" | "area" | "traverse" | "earthwork" | "curves";
export type ThemeMode = "light" | "dark";

export interface LevelingRow {
  id: string;
  station: string;
  bs: number | null;
  is: number | null;
  fs: number | null;
  distance: number | null;
  remarks: string;
}

export interface LevelingResult {
  rows: Array<LevelingRow & { rise: number | null; fall: number | null; rl: number | null; hi: number | null }>;
  sumBS: number;
  sumFS: number;
  sumRise: number;
  sumFall: number;
  bsFsDifference: number;
  riseFallDifference: number;
  rlDifference: number | null;
  balanced: boolean;
  firstRL: number | null;
  lastRL: number | null;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface TraverseLeg {
  distance: number;
  bearing: number;
}

export interface TraversePoint extends Point2D {
  name: string;
  latitude: number;
  departure: number;
}

export interface EarthworkSection {
  chainage: number;
  groundRL: number;
  formationRL: number;
  width: number;
  sideSlope: number;
}

export interface CurveElements {
  radius: number;
  intersectionAngle: number;
  tangent: number;
  length: number;
  longChord: number;
  external: number;
  middleOrdinate: number;
}

export type AreaUnit =
  | "m2"
  | "ft2"
  | "acre"
  | "hectare"
  | "decimal"
  | "katha"
  | "bigha";
