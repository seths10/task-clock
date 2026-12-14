// Pure helpers for drawing the 24-hour clock face. They have no React or DOM
// dependencies, so they can be unit tested on their own.

// The dial is a 24-hour clock: 360° / 24h = 15° per hour, with midnight at
// the top (0°) and angles increasing clockwise.
export const getAngle = (time: Date): number => {
  const hours = time.getHours();
  const minutes = time.getMinutes();
  return ((hours + minutes / 60) / 24) * 360;
};

// Turns an angle on the dial into SVG x/y coordinates around `center`.
// In SVG maths 0° points right (3 o'clock), so we subtract 90° to start at
// the top instead.
export const getCoordinatesForAngle = (
  angle: number,
  radius: number,
  center: number
) => {
  const radians = (angle - 90) * (Math.PI / 180);
  const x = center + radius * Math.cos(radians);
  const y = center + radius * Math.sin(radians);
  return { x, y };
};
