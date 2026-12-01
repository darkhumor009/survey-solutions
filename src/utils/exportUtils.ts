import type { LevelingResult } from "../types/survey";

function escapeCsv(value: string | number | null | undefined) {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function downloadCSV(filename: string, rows: Array<Array<string | number | null | undefined>>) {
  const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function levelingCSV(result: LevelingResult) {
  return [
    ["Station", "BS", "IS", "FS", "Rise", "Fall", "RL", "Distance", "Remarks"],
    ...result.rows.map((row) => [row.station, row.bs, row.is, row.fs, row.rise, row.fall, row.rl, row.distance, row.remarks]),
  ];
}
