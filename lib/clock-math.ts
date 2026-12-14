// Pure helpers for drawing the 24-hour clock face. They have no React or DOM
// dependencies, so they can be unit tested on their own.

// The dial is a 24-hour clock: 360° / 24h = 15° per hour, with midnight at
// the top (0°) and angles increasing clockwise.
export const getAngle = (time: Date): number => {
  const hours = time.getHours();
  const minutes = time.getMinutes();
  return ((hours + minutes / 60) / 24) * 360;
};

const roundTo2 = (value: number) => Math.round(value * 100) / 100;

// Turns an angle on the dial into SVG x/y coordinates around `center`.
// In SVG maths 0° points right (3 o'clock), so we subtract 90° to start at
// the top instead. Results are rounded to 0.01px: Node and the browser can
// disagree in the 14th decimal place of Math.cos/sin, which React reports as
// a hydration mismatch.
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

// SVG arcs need a "large arc" flag: 1 when the arc covers more than half the
// circle. We measure clockwise from start to end, and the "+ 360) % 360"
// wraps the result so a task that crosses midnight (e.g. 22:00 to 01:00,
// 330° to 15°) still gets the right span (45°).
export const getLargeArcFlag = (startAngle: number, endAngle: number) => {
  const sweep = (endAngle - startAngle + 360) % 360;
  return sweep > 180 ? 1 : 0;
};

// The inverse of getCoordinatesForAngle: given a point (e.g. where the user
// clicked), returns its angle on the dial, 0° at the top, going clockwise.
// atan2 measures from 3 o'clock, so we add 90° to start at 12 o'clock, then
// wrap negative angles into the 0-360 range.
export const getAngleFromPoint = (x: number, y: number, center: number) => {
  const degrees = (Math.atan2(y - center, x - center) * 180) / Math.PI + 90;
  return (degrees + 360) % 360;
};

// The inverse of getAngle: turns an angle into minutes since midnight,
// snapped to the nearest `step` minutes. The "% (24 * 60)" makes a click just
// before the top of the dial (e.g. 359°) snap to midnight (0), not 24:00.
export const angleToMinutes = (angle: number, step: number) => {
  const minutes = (angle / 360) * 24 * 60;
  return (Math.round(minutes / step) * step) % (24 * 60);
};

// Minutes since midnight to an angle on the dial, e.g. 360 (06:00) is 90°.
export const minutesToAngle = (minutes: number) => (minutes / (24 * 60)) * 360;
