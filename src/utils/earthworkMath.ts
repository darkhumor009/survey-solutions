import type { EarthworkSection } from "../types/survey";

export function crossSectionArea(section: EarthworkSection) {
  const depth = section.groundRL - section.formationRL;
  const sideArea = Math.max(0, section.sideSlope) * depth * depth;
  const area = Math.max(0, Math.max(0, section.width) * Math.abs(depth) + sideArea);
  return { cut: depth > 0 ? area : 0, fill: depth < 0 ? area : 0, depth };
}

export function earthworkVolumes(sections: EarthworkSection[]) {
  const averageEndArea = { cut: 0, fill: 0 };
  const prismoidal = { cut: 0, fill: 0 };
  for (let i = 0; i < sections.length - 1; i += 1) {
    const length = Math.abs(sections[i + 1].chainage - sections[i].chainage);
    const start = crossSectionArea(sections[i]);
    const end = crossSectionArea(sections[i + 1]);
    const midSection: EarthworkSection = {
      ...sections[i],
      chainage: (sections[i].chainage + sections[i + 1].chainage) / 2,
      groundRL: (sections[i].groundRL + sections[i + 1].groundRL) / 2,
      formationRL: (sections[i].formationRL + sections[i + 1].formationRL) / 2,
      width: (sections[i].width + sections[i + 1].width) / 2,
      sideSlope: (sections[i].sideSlope + sections[i + 1].sideSlope) / 2,
    };
    const mid = crossSectionArea(midSection);
    for (const kind of ["cut", "fill"] as const) {
      averageEndArea[kind] += ((start[kind] + end[kind]) / 2) * length;
      prismoidal[kind] += ((start[kind] + 4 * mid[kind] + end[kind]) / 6) * length;
    }
  }
  return {
    averageEndArea: averageEndArea.cut + averageEndArea.fill,
    prismoidal: prismoidal.cut + prismoidal.fill,
    averageEndAreaCut: averageEndArea.cut,
    averageEndAreaFill: averageEndArea.fill,
    prismoidalCut: prismoidal.cut,
    prismoidalFill: prismoidal.fill,
  };
}
