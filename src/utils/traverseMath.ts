import type { TraverseLeg, TraversePoint } from "../types/survey";

export function traverseCoordinates(legs: TraverseLeg[]) {
  let northing = 0;
  let easting = 0;
  const raw: TraversePoint[] = [{ name: "P1", x: 0, y: 0, latitude: 0, departure: 0 }];
  const components = legs.map((leg, index) => {
    const radians = (leg.bearing * Math.PI) / 180;
    const latitude = leg.distance * Math.cos(radians);
    const departure = leg.distance * Math.sin(radians);
    northing += latitude;
    easting += departure;
    raw.push({ name: `P${index + 2}`, x: easting, y: northing, latitude, departure });
    return { latitude, departure, distance: leg.distance };
  });
  const closingError = Math.hypot(northing, easting);
  const perimeter = legs.reduce((sum, leg) => sum + leg.distance, 0);
  const adjusted: TraversePoint[] = [{ name: "P1", x: 0, y: 0, latitude: 0, departure: 0 }];
  let adjustedN = 0;
  let adjustedE = 0;
  components.forEach((component, index) => {
    const correctionN = perimeter > 0 ? (-northing * component.distance) / perimeter : 0;
    const correctionE = perimeter > 0 ? (-easting * component.distance) / perimeter : 0;
    adjustedN += component.latitude + correctionN;
    adjustedE += component.departure + correctionE;
    adjusted.push({ name: `P${index + 2}`, x: adjustedE, y: adjustedN, latitude: adjustedN, departure: adjustedE });
  });
  return { components, raw, adjusted, northing, easting, closingError, perimeter, precision: closingError > 0 ? perimeter / closingError : Infinity };
}
