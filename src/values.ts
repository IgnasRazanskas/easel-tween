import { Color, Quat, Vec2, Vec3, Vec4 } from 'playcanvas';

/** What a tween can animate. */
export type Tweenable = number | string | Vec2 | Vec3 | Vec4 | Quat | Color;

/** `T`, or for a literal such as `5` the type it belongs to. */
export type Widen<T> = T extends number ? number : T extends string ? string : T;

/** How to calculate with one kind of value. A change is what takes the start to the end. */
export interface ValueType<T> {
  copy(value: T): T;
  /** The change from one value to another. */
  difference(from: T, to: T): T;
  /** `value` after `change`. */
  add(value: T, change: T): T;
  /** `start` after a share of `change`. Can write to `out`, which is not kept between frames. */
  blend(start: T, change: T, share: number, out: T): T;
  /** How far a change is, for speed-based tweens. */
  length(change: T): number;
  round?(value: T): T;
}

const numbers: ValueType<number> = {
  copy: (value) => value,
  difference: (from, to) => to - from,
  add: (value, change) => value + change,
  blend: (start, change, share) => start + change * share,
  length: Math.abs,
  round: Math.round,
};

type Fields<K extends string> = Record<K, number> & { clone(): Fields<K> };

/** Vectors and colors: every field on its own. */
function fields<K extends string, T extends Fields<K>>(...keys: K[]): ValueType<T> {
  const each = (value: T, change: (key: K) => number): T => {
    for (const key of keys) (value as Record<K, number>)[key] = change(key);
    return value;
  };
  const copy = (value: T): T => value.clone() as T;
  return {
    copy,
    difference: (from, to) => each(copy(to), (key) => to[key] - from[key]),
    add: (value, change) => each(copy(value), (key) => value[key] + change[key]),
    blend: (start, change, share, out) => each(out, (key) => start[key] + change[key] * share),
    length: (change) => Math.hypot(...keys.map((key) => change[key])),
    round: (value) => each(value, (key) => Math.round(value[key])),
  };
}

const axis = new Vec3();
const turn = new Quat();

/** The turn from one rotation to another, the short way, around the axes of the parent. */
const rotations: ValueType<Quat> = {
  copy: (value) => value.clone(),
  difference: (from, to) => new Quat().mul2(to, new Quat().invert(from)).normalize(),
  add: (value, change) => new Quat().mul2(change, value),
  blend: (start, change, share, out) => {
    const sign = change.w < 0 ? -1 : 1;
    axis.set(change.x * sign, change.y * sign, change.z * sign);
    const sine = axis.length();
    if (sine < 1e-7) return out.copy(start);
    const angle = 2 * Math.atan2(sine, change.w * sign);
    turn.setFromAxisAngle(axis.mulScalar(1 / sine), ((angle * share) / Math.PI) * 180);
    return out.mul2(turn, start);
  },
  length: (change) => (2 * Math.acos(Math.min(1, Math.abs(change.w))) * 180) / Math.PI,
};

/** Types the end over the start, one character after another. */
export function typeText(from: string, to: string, share: number, hidden?: () => string): string {
  const before = [...from];
  const after = [...to];
  const length = Math.max(before.length, after.length);
  const typed = Math.round(length * Math.min(1, Math.max(0, share)));
  const rest = hidden
    ? after.slice(typed).map((char) => (/\s/.test(char) ? char : hidden()))
    : before.slice(typed);
  return after.slice(0, typed).join('') + rest.join('');
}

const texts: ValueType<string> = {
  copy: (value) => value,
  difference: (_from, to) => to,
  add: (value, change) => value + change,
  blend: (start, change, share) => typeText(start, change, share),
  length: (change) => [...change].length,
};

export const colorsWithAlpha = fields<'r' | 'g' | 'b' | 'a', Color>('r', 'g', 'b', 'a');
/** Most components keep the opacity apart from the color. */
export const colorsWithoutAlpha = fields<'r' | 'g' | 'b', Color>('r', 'g', 'b');

const types: [new () => object, unknown][] = [
  [Vec2, fields<'x' | 'y', Vec2>('x', 'y')],
  [Vec3, fields<'x' | 'y' | 'z', Vec3>('x', 'y', 'z')],
  [Vec4, fields<'x' | 'y' | 'z' | 'w', Vec4>('x', 'y', 'z', 'w')],
  [Quat, rotations],
  [Color, colorsWithAlpha],
];

/** How to calculate with a value. Throws if tweens cannot animate it. */
export function valueType<T>(value: T): ValueType<T> {
  if (typeof value === 'number') return numbers as unknown as ValueType<T>;
  if (typeof value === 'string') return texts as unknown as ValueType<T>;
  const type = types.find(([constructor]) => value instanceof constructor);
  if (!type) {
    throw new TypeError(
      'A tween can only animate a number, string, Vec2, Vec3, Vec4, Quat or Color, not ' +
        (value === null ? 'null' : typeof value),
    );
  }
  return type[1] as ValueType<T>;
}
