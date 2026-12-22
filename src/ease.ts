import type { Curve } from 'playcanvas';

/**
 * How a tween accelerates and slows down. `In` starts slowly, `Out` ends slowly, and `InOut` does
 * both. See https://easings.net for what they look like.
 *
 * The values are their names, so `setEase('OutBounce')` works too.
 */
export const Ease = {
  /** The same speed from start to end. */
  Linear: 'Linear',
  /** Starts slowly, along a sine wave. The gentlest curve. */
  InSine: 'InSine',
  /** Ends slowly, along a sine wave. */
  OutSine: 'OutSine',
  /** Starts and ends slowly, along a sine wave. */
  InOutSine: 'InOutSine',
  /** Starts slowly (power of 2). */
  InQuad: 'InQuad',
  /** Ends slowly (power of 2). The default. */
  OutQuad: 'OutQuad',
  /** Starts and ends slowly (power of 2). */
  InOutQuad: 'InOutQuad',
  /** Starts slowly (power of 3). */
  InCubic: 'InCubic',
  /** Ends slowly (power of 3). */
  OutCubic: 'OutCubic',
  /** Starts and ends slowly (power of 3). */
  InOutCubic: 'InOutCubic',
  /** Starts slowly (power of 4). */
  InQuart: 'InQuart',
  /** Ends slowly (power of 4). */
  OutQuart: 'OutQuart',
  /** Starts and ends slowly (power of 4). */
  InOutQuart: 'InOutQuart',
  /** Starts slowly (power of 5). */
  InQuint: 'InQuint',
  /** Ends slowly (power of 5). */
  OutQuint: 'OutQuint',
  /** Starts and ends slowly (power of 5). */
  InOutQuint: 'InOutQuint',
  /** Almost still at first, then very fast. */
  InExpo: 'InExpo',
  /** Very fast at first, then almost still. */
  OutExpo: 'OutExpo',
  /** Almost still at both ends, very fast halfway. */
  InOutExpo: 'InOutExpo',
  /** Starts slowly, along a quarter circle. */
  InCirc: 'InCirc',
  /** Ends slowly, along a quarter circle. */
  OutCirc: 'OutCirc',
  /** Starts and ends slowly, along quarter circles. */
  InOutCirc: 'InOutCirc',
  /** Swings around the start like a spring before it goes. Uses amplitude and period. */
  InElastic: 'InElastic',
  /** Swings around the end like a spring. Uses amplitude and period. */
  OutElastic: 'OutElastic',
  /** Swings around both ends. Uses amplitude and period. */
  InOutElastic: 'InOutElastic',
  /** Moves back a little before it goes. Uses overshoot. */
  InBack: 'InBack',
  /** Goes a little too far, then back to the end. Uses overshoot. */
  OutBack: 'OutBack',
  /** Goes too far at both ends. Uses overshoot. */
  InOutBack: 'InOutBack',
  /** Bounces off the start with growing jumps. */
  InBounce: 'InBounce',
  /** Bounces on the end like a dropped ball. */
  OutBounce: 'OutBounce',
  /** Bounces at both ends. */
  InOutBounce: 'InOutBounce',
  /**
   * Goes back and forth between the start and the end. The overshoot is how many times: an even
   * number finishes at the start, an odd one at the end. The period, from -1 to 1, is how much the
   * flashes weaken towards the end (above 0) or begin weak (below 0).
   */
  Flash: 'Flash',
  /** {@link Ease.Flash} that gets faster. */
  InFlash: 'InFlash',
  /** {@link Ease.Flash} that gets slower. */
  OutFlash: 'OutFlash',
  /** {@link Ease.Flash} that is fastest halfway. */
  InOutFlash: 'InOutFlash',
} as const;
export type Ease = (typeof Ease)[keyof typeof Ease];

/**
 * A custom ease. Gets the share of the time that has passed, from 0 to 1, and returns the share of
 * the way to be at. That may be below 0 or above 1.
 */
export type EaseFunction = (time: number) => number;

/** Anything `setEase` takes: a name from {@link Ease}, a PlayCanvas `Curve`, or a function. */
export type EaseInput = Ease | Curve | EaseFunction;

type Shape = (t: number, overshoot: number, period: number) => number;

const { PI, asin, cos, max, min, sin, sqrt } = Math;

const power =
  (exponent: number): EaseFunction =>
  (t) =>
    t ** exponent;

/** How each family starts. The other variants are the same curve, turned around. */
const families: Record<string, Shape> = {
  Sine: (t) => 1 - cos((t * PI) / 2),
  Quad: power(2),
  Cubic: power(3),
  Quart: power(4),
  Quint: power(5),
  Expo: (t) => (t === 0 ? 0 : 2 ** (10 * t - 10)),
  Circ: (t) => 1 - sqrt(max(0, 1 - t * t)),
  Back: (t, overshoot) => t * t * ((overshoot + 1) * t - overshoot),
  Elastic: elastic,
  Bounce: (t) => 1 - bounce(1 - t),
};

function elastic(t: number, amplitude: number, period: number): number {
  if (t === 0 || t === 1) return t;
  const length = period || 0.3;
  const height = max(amplitude, 1);
  const shift = (length / (2 * PI)) * asin(1 / height);
  return -(height * 2 ** (10 * (t - 1)) * sin(((t - 1 - shift) * 2 * PI) / length));
}

function bounce(t: number): number {
  const n = 7.5625;
  if (t < 1 / 2.75) return n * t * t;
  if (t < 2 / 2.75) return n * (t - 1.5 / 2.75) ** 2 + 0.75;
  if (t < 2.5 / 2.75) return n * (t - 2.25 / 2.75) ** 2 + 0.9375;
  return n * (t - 2.625 / 2.75) ** 2 + 0.984375;
}

function flash(t: number, overshoot: number, period: number): number {
  const count = max(1, Math.round(overshoot));
  const step = min(Math.floor(t * count), count - 1);
  const part = t * count - step;
  const wave = step % 2 === 0 ? part : 1 - part;
  // What it settles on as it weakens: the way there for an odd count, or the start.
  const rest = count % 2 === 1 ? t : 0;
  const strength = period >= 0 ? 1 - period * t : 1 + period * (1 - t);
  return rest + (wave - rest) * strength;
}

function variants(shape: Shape): Record<'In' | 'Out' | 'InOut', Shape> {
  return {
    In: shape,
    Out: (t, o, p) => 1 - shape(1 - t, o, p),
    InOut: (t, o, p) => (t < 0.5 ? shape(t * 2, o, p) / 2 : 1 - shape((1 - t) * 2, o, p) / 2),
  };
}

const shapes = new Map<string, Shape>([
  ['Linear', (t) => t],
  ['Flash', flash],
]);
for (const [name, shape] of Object.entries(families)) {
  for (const [kind, variant] of Object.entries(variants(shape))) shapes.set(kind + name, variant);
}
for (const [kind, variant] of Object.entries(variants(power(2)))) {
  shapes.set(`${kind}Flash`, (t, o, p) => flash(variant(t, 0, 0), o, p));
}

export function isFlash(ease: EaseInput): boolean {
  return typeof ease === 'string' && ease.endsWith('Flash');
}

/** Turns what the user gave into a function of time and the two parameters. */
export function resolveEase(ease: EaseInput): Shape {
  if (typeof ease === 'function') return ease;
  if (typeof ease === 'object') return (t) => ease.value(t);
  const shape = shapes.get(ease);
  if (!shape) throw new Error(`Unknown ease "${String(ease)}"`);
  return shape;
}

/**
 * An ease that moves in visible steps, like stop motion.
 * @param count How many steps the tween has.
 * @param ease The curve the steps are on.
 * @example
 * this.entity.doMoveX(5, 2).setEase(steps(8, Ease.InOutQuad));
 */
export function steps(count: number, ease: EaseInput = Ease.OutQuad): EaseFunction {
  const shape = resolveEase(ease);
  const last = max(1, Math.round(count));
  return (t) => shape(t >= 1 ? 1 : Math.floor(t * last) / last, 1.70158, 0);
}
