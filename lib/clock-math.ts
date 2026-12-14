
// 24-hour dial: 15° per hour, midnight at the top, clockwise.
export const getAngle = (time: Date): number => {
  const hours = time.getHours();
  const minutes = time.getMinutes();
  return ((hours + minutes / 60) / 24) * 360;
};

const roundTo2 = (value: number) => Math.round(value * 100) / 100;

// SVG 0° points right, so subtract 90°. Rounded so server and browser agree.
export const getCoordinatesForAngle = (
  angle: number,
  radius: number,
  center: number
) => {
  const radians = (angle - 90) * (Math.PI / 180);
  const x = center + radius * Math.cos(radians);
  const y = center + radius * Math.sin(radians);
  return { x: roundTo2(x), y: roundTo2(y) };
};

// Clockwise sweep, wrapped so arcs across midnight work.
export const getLargeArcFlag = (startAngle: number, endAngle: number) => {
  const sweep = (endAngle - startAngle + 360) % 360;
  return sweep > 180 ? 1 : 0;
};

// Inverse of getCoordinatesForAngle: atan2 starts at 3 o'clock, so add 90°.
export const getAngleFromPoint = (x: number, y: number, center: number) => {
  const degrees = (Math.atan2(y - center, x - center) * 180) / Math.PI + 90;
  return (degrees + 360) % 360;
};

// Inverse of getAngle, snapped to `step`; 359° wraps to midnight.
export const angleToMinutes = (angle: number, step: number) => {
  const minutes = (angle / 360) * 24 * 60;
  return (Math.round(minutes / step) * step) % (24 * 60);
};

export const minutesToAngle = (minutes: number) => (minutes / (24 * 60)) * 360;
