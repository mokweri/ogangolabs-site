/** Starts and ends gently, so the eye finds no line where the fade begins. */
const ease = (t: number) => t * t * (3 - 2 * t);

const round = (value: number) => Number(value.toFixed(2));

/**
 * Gradient stops that ease from one colour to another, bending towards `via`.
 * Plain two-colour gradients show a visible edge at each end, and turn grey in
 * the middle between a strong and a pale colour. Many small steps along a curve,
 * mixed in a perceptual colour space, do neither. Positions are in `unit`.
 */
export function easedStops(
  from: string,
  via: string,
  to: string,
  start: number,
  end: number,
  unit: '%' | 'px' = '%',
  steps = 20,
): string {
  const mix = (a: string, b: string, share: number) =>
    `color-mix(in oklab, ${a}, ${b} ${share}%)`;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const share = round(ease(t) * 100);
    // A quadratic curve through the three colours, so there is no kink at `via`.
    const colour = mix(mix(from, via, share), mix(via, to, share), share);
    return `${colour} ${round(start + t * (end - start))}${unit}`;
  }).join(', ');
}

/** The same curve as SVG stops from black to white, for use in a mask. */
export const easedMaskStops = (steps = 12): string =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const level = Math.round(ease(t) * 255);
    return `<stop offset="${round(t)}" stop-color="rgb(${level},${level},${level})"/>`;
  }).join('');
